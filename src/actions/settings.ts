'use server';

import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function updateUserLocation(latitude: number, longitude: number) {
  const user = await requireUser();

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return { success: false, error: 'Invalid coordinates' };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { latitude, longitude },
    });
    return { success: true };
  } catch (error) {
    console.error('updateUserLocation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save location',
    };
  }
}
