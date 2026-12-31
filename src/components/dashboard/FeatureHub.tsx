'use client';

import Link from 'next/link';
import { Shirt, Compass, Sparkles, Layers, Plus, HelpCircle, MessageSquare } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { startOnboardingTour } from './OnboardingTour';

const FEATURES = [
  {
    href: '#capsule-deck',
    title: "Today's Capsule",
    description: 'Swipe through up to 6 weather- & plan-aware outfits with styling tips.',
    action: 'Jump to deck',
    icon: Layers,
    accent: 'bg-marigold/30 text-ink',
  },
  {
    href: '/dashboard/closet',
    title: 'Your Closet',
    description: 'Upload photos, auto-tag with Gemini AI, and organize pieces by rail.',
    action: 'Open closet',
    icon: Shirt,
    accent: 'bg-plum/15 text-plum',
  },
  {
    href: '/dashboard/discover',
    title: 'Discover Gaps',
    description: 'Spot versatile staples and pairing ideas using clothes you already own.',
    action: 'View insights',
    icon: Compass,
    accent: 'bg-teal/15 text-teal',
  },
  {
    href: '/dashboard/profile',
    title: 'Style DNA',
    description: 'Explore your trait radar, top palette, acceptance rate, and wear stats.',
    action: 'See Style DNA',
    icon: Sparkles,
    accent: 'bg-raspberry/15 text-raspberry',
  },
];

export default function FeatureHub({ closetCount }: { closetCount: number }) {
  return (
    <section className="space-y-4 pt-4 border-t-2 border-dashed border-ink/15" aria-label="Explore MUSE features">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Explore MUSE</h2>
          <p className="text-xs font-semibold text-ink/70">
            Everything in your wardrobe workspace — {closetCount} {closetCount === 1 ? 'piece' : 'pieces'} saved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/closet"
            className="doodle-btn bg-marigold text-ink px-3 py-1.5 font-display text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus size={14} /> Add Garment
          </Link>
          <button
            type="button"
            onClick={startOnboardingTour}
            className="doodle-btn bg-paper text-ink px-3 py-1.5 font-display text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle size={14} className="text-plum" /> Take a Tour
          </button>
          <Link
            href="/contact"
            className="doodle-btn bg-paper text-ink px-3 py-1.5 font-display text-xs font-bold inline-flex items-center gap-1.5"
          >
            <MessageSquare size={14} className="text-teal" /> Feedback
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FEATURES.map(({ href, title, description, action, icon: Icon, accent }) => (
          <Link key={title} href={href} className="group block">
            <Card className="h-full flex flex-col justify-between gap-3 transition-transform group-hover:-translate-y-0.5">
              <div className="space-y-2">
                <span className={`w-9 h-9 rounded-xl border-2 border-ink flex items-center justify-center ${accent}`}>
                  <Icon size={18} />
                </span>
                <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
                <p className="text-xs font-semibold text-ink/75 leading-relaxed">{description}</p>
              </div>
              <span className="font-display text-xs font-bold text-plum group-hover:underline">
                {action} →
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
