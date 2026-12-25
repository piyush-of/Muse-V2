'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { uploadGarmentPhoto } from '@/lib/cloudinary';
import { tagGarmentImage } from '@/lib/gemini';
import { CATEGORIES, SEASONS, FORMALITIES, MAX_UPLOAD_BYTES } from '@/constants';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

const updateSchema = z.object({
  category: z.enum(CATEGORIES),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex color like #4A1D6E'),
  season: z.enum(SEASONS),
  formality: z.enum(FORMALITIES),
});

function estimateBase64Bytes(dataUrl: string): number {
  const base64 = dataUrl.includes(',') ? dataUrl.slice(dataUrl.indexOf(',') + 1) : dataUrl;
  return Math.floor((base64.length * 3) / 4);
}

export async function addClosetItem(base64Image: string, mimeType: string, fileName: string) {
  const user = await requireUser();

  if (!ALLOWED_MIME.has(mimeType)) {
    return { success: false, error: 'Please upload a JPEG, PNG, or WebP image.' };
  }

  if (estimateBase64Bytes(base64Image) > MAX_UPLOAD_BYTES) {
    return { success: false, error: 'Image is too large. Please keep uploads under 1 MB.' };
  }

  // 1. Upload first. If storage fails, throw/return error and save NOTHING.
  let media;
  try {
    media = await uploadGarmentPhoto(base64Image, fileName, user.id);
  } catch (error) {
    console.error('Upload failed (nothing saved):', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Photo upload failed. Nothing was saved.',
    };
  }

  // 2. Auto-tag with Gemini. If AI fails, keep the uploaded photo and ask user to tag manually.
  const { tags, aiFailed } = await tagGarmentImage(base64Image, mimeType);

  try {
    const newItem = await prisma.closetItem.create({
      data: {
        userId: user.id,
        photoUrl: media.originalUrl,
        thumbnailUrl: media.thumbnailUrl,
        category: tags.category,
        color: tags.color,
        season: tags.season,
        formality: tags.formality,
      },
    });

    await recalculateStyleDNA(user.id);
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/closet');
    return { success: true, item: newItem, aiFailed };
  } catch (error) {
    console.error('addClosetItem DB error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save item.',
    };
  }
}

export async function updateClosetItem(
  id: string,
  data: { category: string; color: string; season: string; formality: string }
) {
  const user = await requireUser();
  const parsed = updateSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid tag values' };
  }

  try {
    const existing = await prisma.closetItem.findFirst({ where: { id, userId: user.id } });
    if (!existing) {
      return { success: false, error: 'Garment not found' };
    }

    const updated = await prisma.closetItem.update({
      where: { id },
      data: parsed.data,
    });

    await recalculateStyleDNA(user.id);
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/closet');
    return { success: true, item: updated };
  } catch (error) {
    console.error('updateClosetItem error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update tags',
    };
  }
}

export async function deleteClosetItem(id: string) {
  const user = await requireUser();

  try {
    const existing = await prisma.closetItem.findFirst({ where: { id, userId: user.id } });
    if (!existing) {
      return { success: false, error: 'Garment not found' };
    }

    await prisma.closetItem.delete({ where: { id } });
    await recalculateStyleDNA(user.id);
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/closet');
    return { success: true };
  } catch (error) {
    console.error('deleteClosetItem error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete garment',
    };
  }
}

async function recalculateStyleDNA(userId: string) {
  try {
    const items = await prisma.closetItem.findMany({ where: { userId } });
    if (items.length === 0) return;

    const colorCounts: Record<string, number> = {};
    for (const item of items) {
      const hex = item.color.toUpperCase();
      colorCounts[hex] = (colorCounts[hex] || 0) + 1;
    }
    const topColors = Object.entries(colorCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([hex]) => hex)
      .slice(0, 5);

    const scoreMap: Record<string, number> = { Casual: 0.1, 'Smart Casual': 0.5, Formal: 0.9 };
    const relaxedStructured =
      items.reduce((sum, i) => sum + (scoreMap[i.formality] ?? 0.5), 0) / items.length;

    const traits = {
      'relaxed-structured': relaxedStructured,
      'neutral-bold': 0.5,
      'minimal-maximal': items.length > 15 ? 0.8 : 0.4,
      'heritage-modern': 0.5,
    };

    await prisma.styleProfile.upsert({
      where: { userId },
      update: { topColors, traits, lastComputedAt: new Date() },
      create: { userId, topColors, traits },
    });
  } catch (err) {
    console.error('recalculateStyleDNA error:', err);
  }
}
