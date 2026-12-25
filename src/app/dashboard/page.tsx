import { getTodayOutfits } from '@/actions/capsule';
import DailyCapsule from '@/components/dashboard/DailyCapsule';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const res = await getTodayOutfits();
  const outfits = res.success ? res.outfits || [] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-bold text-ink">Today&apos;s Capsule</h1>
        <p className="text-sm font-semibold text-ink/70 mt-1 max-w-xl">
          Daily outfit picks built from your real closet and local weather.
        </p>
      </div>

      <DailyCapsule initialOutfits={outfits} />
    </div>
  );
}
