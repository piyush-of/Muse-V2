import { getTodayOutfits } from '@/actions/capsule';
import { getTodayContext } from '@/actions/context';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import DailyCapsule from '@/components/dashboard/DailyCapsule';
import FeatureHub from '@/components/dashboard/FeatureHub';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await requireUser();
  const [outfitsRes, contextRes, closetCount] = await Promise.all([
    getTodayOutfits(),
    getTodayContext(),
    prisma.closetItem.count({ where: { userId: user.id } }),
  ]);
  const outfits = outfitsRes.success ? outfitsRes.outfits || [] : [];
  const initialContext = contextRes.success ? contextRes.calendarEvent || '' : '';

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-4xl font-bold text-ink">Today&apos;s Capsule</h1>
          <p className="text-sm font-semibold text-ink/70 mt-1 max-w-xl">
            Daily outfit picks built from your real closet, local weather, and schedule.
          </p>
        </div>

        <DailyCapsule initialOutfits={outfits} initialContext={initialContext} />
      </div>

      <FeatureHub closetCount={closetCount} />
    </div>
  );
}
