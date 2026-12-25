import { getWardrobeGaps } from '@/actions/discover';
import DiscoverGrid from '@/components/dashboard/DiscoverGrid';

export const dynamic = 'force-dynamic';

export default async function DiscoverPage() {
  const res = await getWardrobeGaps();
  return (
    <DiscoverGrid
      gaps={res.success ? res.gaps || [] : []}
      ownedItems={res.success ? res.ownedItems || [] : []}
    />
  );
}
