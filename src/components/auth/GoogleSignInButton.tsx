'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithPopup } from 'firebase/auth';
import { getClientAuth, googleProvider } from '@/lib/firebase-client';
import { Button } from '@/components/ui/Button';

interface GoogleSignInButtonProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function GoogleSignInButton({
  label = 'Continue with Google',
  size = 'md',
  className,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const cred = await signInWithPopup(getClientAuth(), googleProvider);
      const idToken = await cred.user.getIdToken();

      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not start session.');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError(null);
      } else {
        setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <Button onClick={handleSignIn} loading={loading} size={size} className={className}>
        {!loading && (
          <svg viewBox="0 0 24 24" className="w-4 h-4 mr-2 shrink-0" aria-hidden="true">
            <path
              fill="#FFFDF7"
              d="M21.35 11.1H12v3.2h5.35c-.25 1.4-1.65 4.1-5.35 4.1-3.2 0-5.85-2.65-5.85-5.9S8.8 6.6 12 6.6c1.85 0 3.1.8 3.8 1.45l2.6-2.5C16.75 4 14.6 3.1 12 3.1 7.1 3.1 3.1 7.1 3.1 12S7.1 20.9 12 20.9c6.95 0 8.6-4.85 8.6-7.35 0-.5-.05-.9-.15-1.35h-.1z"
            />
          </svg>
        )}
        <span>{label}</span>
      </Button>
      {error && (
        <p role="alert" className="text-xs font-bold text-raspberry text-center max-w-xs">
          {error}
        </p>
      )}
    </div>
  );
}
