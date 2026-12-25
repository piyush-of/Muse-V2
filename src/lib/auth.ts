import 'server-only';
import { cookies } from 'next/headers';
import { getAdminAuth } from './firebase-admin';
import { prisma } from './prisma';

export const SESSION_COOKIE = 'muse_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 5; // 5 days

export interface SessionUser {
  id: string; // Prisma User.id
  email: string;
  name: string | null;
}

export async function auth(): Promise<{ user: SessionUser } | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionCookie) return null;

  try {
    const decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
    const user = await prisma.user.findUnique({
      where: { firebaseUid: decoded.uid },
      select: { id: true, email: true, name: true },
    });
    if (!user) return null;
    return { user };
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }
  return session.user;
}
