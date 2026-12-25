export const runtime = "nodejs";

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAdminAuth } from '@/lib/firebase-admin';
import { prisma } from '@/lib/prisma';
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from '@/lib/auth';
import { DEFAULT_TRAITS } from '@/constants';

const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const idToken = typeof body?.idToken === 'string' ? body.idToken : '';
    if (!idToken) {
      return NextResponse.json({ error: 'Missing ID token.' }, { status: 400 });
    }

    const adminAuth = getAdminAuth();
    const decoded = await adminAuth.verifyIdToken(idToken, true);

    if (!decoded.email || decoded.email_verified !== true) {
      return NextResponse.json(
        { error: 'A verified email address is required.' },
        { status: 403 }
      );
    }

    const email = decoded.email.toLowerCase();
    const name = decoded.name || null;

    // 1. Existing Firebase-linked account
    let user = await prisma.user.findUnique({ where: { firebaseUid: decoded.uid } });

    if (!user) {
      // 2. Link existing account by verified email (only if not linked to a different Firebase user)
      const existingByEmail = await prisma.user.findUnique({ where: { email } });

      if (existingByEmail) {
        if (existingByEmail.firebaseUid && existingByEmail.firebaseUid !== decoded.uid) {
          return NextResponse.json(
            { error: 'This email is already linked to another account.' },
            { status: 409 }
          );
        }
        user = await prisma.user.update({
          where: { id: existingByEmail.id },
          data: {
            firebaseUid: decoded.uid,
            name: existingByEmail.name || name,
          },
        });
      } else {
        // 3. First login: create User + StyleProfile together
        user = await prisma.$transaction(async (tx) => {
          const created = await tx.user.create({
            data: { email, name, firebaseUid: decoded.uid },
          });
          await tx.styleProfile.create({
            data: {
              userId: created.id,
              traits: DEFAULT_TRAITS,
              topColors: [],
            },
          });
          return created;
        });
      }
    }

    // Create 5-day Firebase session cookie (expiresIn is ms; cookie maxAge is seconds)
    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_TTL_SECONDS * 1000,
    });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, sessionCookie, {
      ...SESSION_COOKIE_OPTIONS,
      maxAge: SESSION_TTL_SECONDS,
    });

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    console.error('POST /api/session error:', error);
    return NextResponse.json({ error: 'Sign-in failed. Please try again.' }, { status: 401 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE)?.value;

  if (sessionCookie) {
    try {
      const adminAuth = getAdminAuth();
      const decoded = await adminAuth.verifySessionCookie(sessionCookie);
      await adminAuth.revokeRefreshTokens(decoded.sub);
    } catch {
      // Cookie already invalid or expired; still clear it below.
    }
  }

  cookieStore.set(SESSION_COOKIE, '', {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: 0,
  });

  return NextResponse.json({ ok: true });
}
