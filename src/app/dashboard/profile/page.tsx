import { getStyleProfileData } from '@/actions/profile';
import ProfileDNA from '@/components/dashboard/ProfileDNA';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const res = await getStyleProfileData();

  if (!res.success || !res.profile) {
    return (
      <div className="space-y-3">
        <h1 className="font-display text-4xl font-bold text-ink">Style DNA</h1>
        <p className="text-sm font-semibold text-ink/70">
          We couldn&apos;t load your style profile right now. Try refreshing.
        </p>
      </div>
    );
  }

  return <ProfileDNA profile={res.profile} />;
}
