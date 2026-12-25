'use server';

import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function getWardrobeGaps() {
  const user = await requireUser();

  try {
    const items = await prisma.closetItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    const ownedPreview = items.slice(0, 4).map((i) => ({
      id: i.id,
      photoUrl: i.photoUrl,
      thumbnailUrl: i.thumbnailUrl,
      category: i.category,
      color: i.color,
      season: i.season,
      formality: i.formality,
    }));

    if (items.length === 0) {
      return {
        success: true,
        ownedItems: ownedPreview,
        gaps: [
          {
            id: 'onboarding-gap',
            title: 'Start your closet',
            type: 'First step',
            description:
              'Upload a few clothes you wear often. MUSE will spot missing layers, color gaps, and build your daily capsule.',
            impact: 'Unlocks daily looks',
            tip: 'Snap tops, bottoms, and shoes on a flat surface in good light.',
          },
        ],
      };
    }

    const categories = new Set(items.map((i) => i.category));
    const uniqueColors = new Set(items.map((i) => i.color.toLowerCase()));
    const formalCount = items.filter((i) => i.formality === 'Formal').length;
    const gaps = [];

    if (!categories.has('Outerwear')) {
      gaps.push({
        id: 'outerwear-gap',
        title: 'No outerwear layer yet',
        type: 'Layering gap',
        description:
          'You have tops and bottoms ready, but no jacket or coat. One versatile layer opens up cooler-weather combos.',
        impact: 'Unlocks layering',
        tip: 'Look for a neutral jacket or cardigan that works with most of your tops.',
      });
    }

    if (uniqueColors.size <= 2 && items.length >= 3) {
      gaps.push({
        id: 'color-gap',
        title: 'Very narrow color palette',
        type: 'Color balance',
        description:
          'Most of your closet shares one or two tones. Adding one contrasting neutral or accent shade multiplies pairings.',
        impact: 'More variety',
        tip: 'Try warm cream, soft teal, or deep plum to complement what you own.',
      });
    }

    if (formalCount === 0 && items.length >= 4) {
      gaps.push({
        id: 'formality-gap',
        title: 'All casual so far',
        type: 'Formality balance',
        description:
          'Your digitized items skew casual. A single smart-casual or formal piece covers events, dinners, and presentations.',
        impact: 'Event-ready',
        tip: 'A clean tailored blazer or crisp trousers pairs with everyday shoes.',
      });
    }

    if (gaps.length === 0) {
      gaps.push({
        id: 'general-balance',
        title: 'Well-balanced wardrobe',
        type: 'Closet health',
        description:
          'Your closet covers multiple categories, colors, and occasions. Keep logging accepted outfits to sharpen Style DNA.',
        impact: 'Great coverage',
        tip: 'Check the Style DNA tab to rediscover pieces you wear least.',
      });
    }

    return { success: true, gaps, ownedItems: ownedPreview };
  } catch (error) {
    console.error('getWardrobeGaps error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to analyze closet gaps',
    };
  }
}
