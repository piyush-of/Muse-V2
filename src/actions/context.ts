'use server';

import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export async function getTodayContext() {
  const user = await requireUser();
  const date = todayStr();

  try {
    const context = await prisma.dailyContext.upsert({
      where: { userId_date: { userId: user.id, date } },
      update: {},
      create: { userId: user.id, date, calendarEvent: '' },
    });
    return { success: true, calendarEvent: context.calendarEvent };
  } catch (error) {
    console.error('getTodayContext error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to load today's context",
    };
  }
}

export async function updateTodayContext(calendarEvent: string) {
  const user = await requireUser();
  const date = todayStr();
  const cleaned = calendarEvent.trim().slice(0, 200);

  try {
    await prisma.dailyContext.upsert({
      where: { userId_date: { userId: user.id, date } },
      update: { calendarEvent: cleaned },
      create: { userId: user.id, date, calendarEvent: cleaned },
    });
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('updateTodayContext error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save today's context",
    };
  }
}
