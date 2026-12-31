'use server';

import { todayStr } from '@/lib/day';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateReasons } from '@/lib/gemini';
import { getWeatherSummary } from '@/lib/weather';
import type { Outfit } from '@/types';
import { revalidatePath } from 'next/cache';

const FORMALITY_SCORE: Record<string, number> = { Casual: 0.1, 'Smart Casual': 0.5, Formal: 0.9 };

export async function getTodayOutfits() {
  const user = await requireUser();
  const date = todayStr();

  try {
    let outfits = await prisma.outfit.findMany({
      where: { userId: user.id, date },
      orderBy: { createdAt: 'asc' },
    });

    if (outfits.length === 0) {
      await compileUserDailyCapsule(user.id, date);
      outfits = await prisma.outfit.findMany({
        where: { userId: user.id, date },
        orderBy: { createdAt: 'asc' },
      });
    }

    const allItemIds = [...new Set(outfits.flatMap((o) => o.itemIds))];
    const ownedItems = allItemIds.length
      ? await prisma.closetItem.findMany({
          where: { id: { in: allItemIds }, userId: user.id },
        })
      : [];
    const itemMap = new Map(ownedItems.map((item) => [item.id, item]));

    const populated: Outfit[] = outfits.map((outfit) => ({
      ...outfit,
      status: outfit.status as Outfit['status'],
      garments: outfit.itemIds
        .map((id) => itemMap.get(id))
        .filter((g): g is NonNullable<typeof g> => Boolean(g)),
    }));

    return { success: true, outfits: populated };
  } catch (error) {
    console.error('getTodayOutfits error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch outfits',
    };
  }
}

export async function acceptOutfit(outfitId: string) {
  const user = await requireUser();

  try {
    const outfit = await prisma.outfit.findFirst({
      where: { id: outfitId, userId: user.id },
    });
    if (!outfit) {
      return { success: false, error: 'Outfit suggestion not found' };
    }
    if (outfit.status === 'accepted') {
      return { success: true };
    }

    await prisma.$transaction(async (tx) => {
      await tx.outfit.update({
        where: { id: outfitId },
        data: { status: 'accepted' },
      });

      await tx.outfit.updateMany({
        where: {
          userId: user.id,
          date: outfit.date,
          id: { not: outfitId },
          status: 'accepted',
        },
        data: { status: 'pending' },
      });

      if (outfit.itemIds.length > 0) {
        const existingWear = await tx.wearEvent.findFirst({
          where: { outfitId },
          select: { id: true },
        });
        if (!existingWear) {
          const ownedIds = await tx.closetItem.findMany({
            where: { id: { in: outfit.itemIds }, userId: user.id },
            select: { id: true },
          });
          await tx.wearEvent.createMany({
            data: ownedIds.map(({ id }) => ({
              userId: user.id,
              closetItemId: id,
              outfitId,
              wornAt: new Date(),
            })),
          });
        }
      }
    });

    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('acceptOutfit error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to accept outfit',
    };
  }
}

export async function rejectOutfit(outfitId: string, reason: string) {
  const user = await requireUser();

  try {
    const existing = await prisma.outfit.findFirst({
      where: { id: outfitId, userId: user.id },
    });
    if (!existing) {
      return { success: false, error: 'Outfit suggestion not found' };
    }

    const updated = await prisma.outfit.update({
      where: { id: outfitId },
      data: {
        status: 'rejected',
        rejectionReason: reason.trim().slice(0, 500) || 'No reason specified',
      },
    });

    revalidatePath('/dashboard');
    return { success: true, outfit: updated };
  } catch (error) {
    console.error('rejectOutfit error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to reject outfit',
    };
  }
}

export async function regenerateTodayCapsule() {
  const user = await requireUser();
  const date = todayStr();

  try {
    await prisma.outfit.deleteMany({ where: { userId: user.id, date } });
    await compileUserDailyCapsule(user.id, date);
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('regenerateTodayCapsule error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to regenerate capsule',
    };
  }
}

function weightedPick<T>(candidates: { item: T; weight: number }[]): T | null {
  const pool = candidates.filter((c) => c.weight > 0);
  if (pool.length === 0) return candidates[0]?.item ?? null;
  const total = pool.reduce((sum, c) => sum + c.weight, 0);
  let roll = Math.random() * total;
  for (const c of pool) {
    roll -= c.weight;
    if (roll <= 0) return c.item;
  }
  return pool[pool.length - 1].item;
}

async function compileUserDailyCapsule(userId: string, dateStr: string) {
  const [items, user, styleProfile, dailyContext, recentWear, recentRejected] = await Promise.all([
    prisma.closetItem.findMany({ where: { userId } }),
    prisma.user.findUnique({ where: { id: userId }, select: { latitude: true, longitude: true } }),
    prisma.styleProfile.findUnique({ where: { userId } }),
    prisma.dailyContext.findUnique({ where: { userId_date: { userId, date: dateStr } } }),
    prisma.wearEvent.findMany({
      where: { userId },
      orderBy: { wornAt: 'desc' },
      distinct: ['closetItemId'],
    }),
    prisma.outfit.findMany({
      where: { userId, status: 'rejected', rejectionReason: { not: null } },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { itemIds: true, rejectionReason: true },
    }),
  ]);

  if (items.length === 0) return;

  const weather = await getWeatherSummary(user?.latitude, user?.longitude);
  const calendarEvent = dailyContext?.calendarEvent?.trim() || 'No plan noted for today';
  const relaxedStructured =
    (styleProfile?.traits as Record<string, number> | undefined)?.['relaxed-structured'] ?? 0.5;

  const lastWornMap = new Map(recentWear.map((w) => [w.closetItemId, w.wornAt.getTime()]));
  const rejectedItemIds = new Set(recentRejected.flatMap((r) => r.itemIds));
  const skipReasons = recentRejected
    .map((r) => r.rejectionReason?.trim())
    .filter((r): r is string => Boolean(r && r !== 'No reason specified'))
    .slice(0, 5);
  const now = Date.now();
  const DAY_MS = 1000 * 60 * 60 * 24;

  const scoreItem = (item: (typeof items)[number]) => {
    const lastWorn = lastWornMap.get(item.id);
    const daysSinceWorn = lastWorn ? (now - lastWorn) / DAY_MS : 45;
    const recencyWeight = Math.min(daysSinceWorn, 60) / 60;
    const formalityWeight = 1 - Math.abs((FORMALITY_SCORE[item.formality] ?? 0.5) - relaxedStructured);
    const rainPenalty = weather.willRain && item.category === 'Shoes' && item.formality === 'Formal' ? 0.5 : 1;
    const skipPenalty = rejectedItemIds.has(item.id) ? 0.5 : 1;
    return Math.max(0.05, recencyWeight * 0.6 + formalityWeight * 0.4) * rainPenalty * skipPenalty;
  };

  const byCategory = (cat: string) => items.filter((i) => i.category === cat);
  const outerwear = byCategory('Outerwear');
  const tops = byCategory('Tops');
  const bottoms = byCategory('Bottoms');
  const shoes = byCategory('Shoes');

  const pickWeighted = (pool: typeof items, exclude: Set<string>) => {
    const eligible = pool.filter((i) => !exclude.has(i.id));
    const source = eligible.length > 0 ? eligible : pool;
    return source.length ? weightedPick(source.map((item) => ({ item, weight: scoreItem(item) }))) : null;
  };

  const looks: { ids: string[]; text: string }[] = [];
  const usedTopIds = new Set<string>();
  const usedBottomIds = new Set<string>();
  const wantsOuterwear = (weather.temperatureC !== null && weather.temperatureC < 18) || weather.willRain;

  for (let idx = 0; idx < 6; idx++) {
    const chosen = [
      { item: pickWeighted(tops.length ? tops : items, usedTopIds), label: 'Tops' },
      { item: pickWeighted(bottoms.length ? bottoms : items, usedBottomIds), label: 'Bottoms' },
      { item: pickWeighted(shoes.length ? shoes : items, new Set()), label: 'Shoes' },
      {
        item: outerwear.length && (wantsOuterwear || idx % 2 === 0) ? pickWeighted(outerwear, new Set()) : null,
        label: 'Outerwear',
      },
    ].filter((entry): entry is { item: (typeof items)[number]; label: string } => Boolean(entry.item));

    if (chosen.length === 0) continue;

    if (chosen[0]) usedTopIds.add(chosen[0].item.id);
    if (chosen[1]) usedBottomIds.add(chosen[1].item.id);

    const ids = chosen.map(({ item }) => item.id);
    if (looks.some((l) => l.ids.join() === ids.join())) continue;
    looks.push({ ids, text: chosen.map(({ item, label }) => `${item.color} ${label}`).join(', ') });
  }

  const reasons = await generateReasons(looks.map((l) => l.text), weather.summary, calendarEvent, skipReasons);
  await prisma.outfit.createMany({
    data: looks.map((l, i) => ({
      userId,
      date: dateStr,
      itemIds: l.ids,
      reasoning: reasons[i] || 'Picked for today’s weather and your wear history.',
      status: 'pending',
    })),
  });
}
