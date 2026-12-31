import Link from 'next/link';
import { Card, CardTitle, CardDescription } from '@/components/ui/Card';
import { MuseLogo } from '@/components/ui/MuseLogo';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-sm text-center space-y-6">
        <div className="space-y-3 flex flex-col items-center">
          <Link href="/" aria-label="MUSE Home">
            <MuseLogo size="lg" />
          </Link>
          <CardTitle className="text-xl">Open your wardrobe</CardTitle>
          <CardDescription>Sign in with Google to access your closet and daily capsule.</CardDescription>
        </div>
        <GoogleSignInButton size="lg" className="w-full" />
        <p className="text-xs font-bold text-ink/60">
          Questions or feedback?{' '}
          <Link href="/contact" className="text-plum underline hover:text-raspberry">
            Contact &amp; Feedback
          </Link>
        </p>
      </Card>
    </div>
  );
}
