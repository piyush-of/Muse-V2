import { Card } from '@/components/ui/Card';
import { GarmentCard, type GarmentCardItem } from '@/components/ui/GarmentCard';

interface WardrobeGap {
  id: string;
  title: string;
  type: string;
  description: string;
  impact: string;
  tip: string;
}

export default function DiscoverGrid({
  gaps,
  ownedItems,
}: {
  gaps: WardrobeGap[];
  ownedItems: GarmentCardItem[];
}) {
  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-4xl font-bold text-ink">Discover</h1>
        <p className="text-sm font-semibold text-ink/70 mt-1 max-w-xl">
          Practical notes about your own closet — zero shopping funnels.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {gaps.map((gap) => (
          <Card key={gap.id} className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-display text-xs font-bold uppercase text-raspberry">
                  {gap.type}
                </span>
                <h2 className="font-display text-xl font-bold text-ink mt-0.5">{gap.title}</h2>
              </div>
              <span className="shrink-0 text-[11px] font-bold bg-marigold border-2 border-ink rounded-full px-2.5 py-0.5">
                {gap.impact}
              </span>
            </div>
            <p className="text-sm text-ink/80 leading-relaxed">{gap.description}</p>
            <p className="text-xs font-bold text-teal border-t-2 border-dashed border-ink/15 pt-2.5">
              Tip: {gap.tip}
            </p>
          </Card>
        ))}
      </div>

      {ownedItems.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-plum">Already in your closet</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {ownedItems.map((item) => (
              <GarmentCard key={item.id} item={item} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
