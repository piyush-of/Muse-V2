'use server';

import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DEFAULT_TRAITS } from '@/constants';

export async function getStyleProfileData() {
  const user = await requireUser();

  try {
    let profile = await prisma.styleProfile.findUnique({ where: { userId: user.id } });
    if (!profile) {
      profile = await prisma.styleProfile.create({
        data: { userId: user.id, traits: DEFAULT_TRAITS, topColors: [] },
      });
    }

    const [outfits, items, closetCount, wearEventsCount] = await Promise.all([
      prisma.outfit.findMany({
        where: { userId: user.id, status: { in: ['accepted', 'rejected'] } },
        select: { status: true },
      }),
      prisma.closetItem.findMany({
        where: { userId: user.id },
        orderBy: [{ wearEvents: { _count: 'asc' } }, { createdAt: 'asc' }],
        take: 1,
      }),
      prisma.closetItem.count({ where: { userId: user.id } }),
      prisma.wearEvent.count({ where: { userId: user.id } }),
    ]);

    const acceptedCount = outfits.filter((o) => o.status === 'accepted').length;
    const totalDecisions = outfits.length;
    const acceptanceRate = totalDecisions > 0 ? Math.round((acceptedCount / totalDecisions) * 100) : 0;

    return {
      success: true,
      profile: {
        traits: profile.traits as Record<string, number>,
        topColors: profile.topColors,
        lastComputedAt: profile.lastComputedAt.toISOString(),
        metrics: { acceptanceRate, totalDecisions, closetCount, wearEventsCount },
        rediscoveryItem: items[0] ?? null,
      },
    };
  } catch (error) {
    console.error('getStyleProfileData error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch style DNA',
    };
  }
}
