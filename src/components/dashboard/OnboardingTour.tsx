'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, CloudSun, Layers, Shirt, Compass, ArrowRight, ArrowLeft, X } from 'lucide-react';
import { MuseLogo } from '@/components/ui/MuseLogo';
import { Button } from '@/components/ui/Button';

const STORAGE_KEY = 'muse_onboarding_done';

interface TourStep {
  target?: string;
  title: string;
  description: string;
  tip: string;
  icon: React.ElementType;
}

const STEPS: TourStep[] = [
  {
    title: 'Welcome to MUSE',
    description:
      'MUSE turns the clothes you already own into effortless, weather-aware daily outfits — ending morning decision fatigue and forgotten closet pieces.',
    tip: 'Takes 30 seconds. You can restart this tour anytime from the sidebar.',
    icon: Sparkles,
  },
  {
    target: 'sky',
    title: 'Live Weather & Calendar Sync',
    description:
      'Checks your local forecast every 10 minutes, highlights the best time to step out, and syncs with Google Calendar so outfits match your next event.',
    tip: 'Default location is Jaipur if browser location is denied.',
    icon: CloudSun,
  },
  {
    target: 'capsule',
    title: "Today's Capsule Deck",
    description:
      'Swipe right (or tap ✓) to wear an outfit and log it to your history. Swipe left (or tap ✕) to skip and teach MUSE what to avoid tomorrow.',
    tip: 'Each top includes a custom color doodle and a quick styling tip.',
    icon: Layers,
  },
  {
    target: 'nav-closet',
    title: 'Your Closet & AI Tagging',
    description:
      'Snap or upload any garment photo. It resizes right in your browser and Gemini automatically tags its category, color, season, and formality.',
    tip: 'Add at least 3–4 pieces to unlock richer daily combinations.',
    icon: Shirt,
  },
  {
    target: 'nav-profile',
    title: 'Discover Gaps & Style DNA',
    description:
      'Spot missing wardrobe staples without shopping funnels, and watch your Style DNA radar evolve from your real wear decisions.',
    tip: 'You are all set — enjoy your capsule!',
    icon: Compass,
  },
];

export function startOnboardingTour() {
  window.dispatchEvent(new CustomEvent('muse:start-tour'));
}

export default function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setOpen(true);
      }
    } catch {}

    const onStart = () => {
      setStep(0);
      setOpen(true);
    };
    window.addEventListener('muse:start-tour', onStart);
    return () => window.removeEventListener('muse:start-tour', onStart);
  }, []);

  useEffect(() => {
    if (!open) return;
    const current = STEPS[step];
    let highlighted: HTMLElement | null = null;

    if (current?.target) {
      highlighted = document.querySelector(`[data-tour="${current.target}"]`);
      if (highlighted) {
        highlighted.scrollIntoView({ behavior: 'smooth', block: 'center' });
        highlighted.classList.add('ring-4', 'ring-marigold', 'ring-offset-2', 'rounded-2xl', 'relative', 'z-[60]');
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (highlighted) {
        highlighted.classList.remove('ring-4', 'ring-marigold', 'ring-offset-2', 'rounded-2xl', 'relative', 'z-[60]');
      }
    };
  }, [open, step]);

  const finish = () => {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {}
    setOpen(false);
  };

  if (!open) return null;

  const current = STEPS[step];
  const Icon = current.icon;
  const isWelcome = step === 0;
  const isLast = step === STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
    >
      <div className="doodle-box bg-paper w-full max-w-md p-6 space-y-5 relative animate-in fade-in duration-150">
        <button
          onClick={finish}
          aria-label="Skip tour"
          className="absolute top-4 right-4 w-8 h-8 rounded-full border-2 border-ink bg-paper hover:bg-marigold/25 flex items-center justify-center cursor-pointer"
        >
          <X size={15} />
        </button>

        {isWelcome ? (
          <div className="space-y-3 pt-1">
            <MuseLogo size="md" />
            <h2 className="font-display text-2xl font-bold text-ink">{current.title}</h2>
          </div>
        ) : (
          <div className="flex items-center gap-3 pr-8">
            <span className="w-10 h-10 rounded-xl bg-marigold border-2 border-ink flex items-center justify-center text-ink shrink-0">
              <Icon size={20} />
            </span>
            <div>
              <span className="text-[11px] font-display font-bold uppercase text-plum">
                Step {step} of {STEPS.length - 1}
              </span>
              <h2 className="font-display text-xl font-bold text-ink leading-tight">{current.title}</h2>
            </div>
          </div>
        )}

        <p className="text-sm font-semibold text-ink/85 leading-relaxed">{current.description}</p>

        <p className="text-xs font-bold text-teal bg-teal/10 border-2 border-dashed border-teal/30 rounded-xl px-3 py-2">
          Tip: {current.tip}
        </p>

        {/* Progress dots */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {STEPS.map((_, idx) => (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  idx === step ? 'w-5 bg-plum' : 'w-2 bg-ink/20'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {step > 0 ? (
              <Button variant="outline" size="sm" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft size={14} className="mr-1" />
                Back
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={finish}>
                Skip
              </Button>
            )}

            {isLast ? (
              <Button size="sm" onClick={finish} className="bg-teal text-paper">
                Finish
              </Button>
            ) : (
              <Button size="sm" onClick={() => setStep((s) => s + 1)}>
                {isWelcome ? 'Start Tour' : 'Next'}
                <ArrowRight size={14} className="ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
