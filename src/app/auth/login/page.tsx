import Link from 'next/link';
import { Card, CardTitle, CardDescription } from '@/components/ui/Card';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-sm text-center space-y-6">
        <div className="space-y-2">
          <Link href="/" className="font-display text-3xl font-bold text-plum">
            MUSE
          </Link>
          <CardTitle className="text-xl">Open your wardrobe</CardTitle>
          <CardDescription>Sign in with Google to access your closet and daily capsule.</CardDescription>
        </div>
        <GoogleSignInButton size="lg" className="w-full" />
      </Card>
    </div>
  );
}
