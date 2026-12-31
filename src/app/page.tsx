'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, MotionConfig } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { GarmentCard } from '@/components/ui/GarmentCard';
import { Card } from '@/components/ui/Card';
import { MuseLogo } from '@/components/ui/MuseLogo';

const DEMO_ITEMS = [
  {
    id: 'demo-top',
    category: 'Tops',
    color: '#E5386D',
    graphic: (
      <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
        <path
          d="M26 16 L12 28 L20 38 L26 32 L26 66 L54 66 L54 32 L60 38 L68 28 L54 16 Q40 26 26 16Z"
          fill="#E5386D"
          stroke="#1D1438"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'demo-outer',
    category: 'Outerwear',
    color: '#FFB000',
    graphic: (
      <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
        <path
          d="M24 14 L10 34 L18 42 L24 34 L24 68 L38 68 L38 22 L42 22 L42 68 L56 68 L56 34 L62 42 L70 34 L56 14 L46 14 L40 24 L34 14Z"
          fill="#FFB000"
          stroke="#1D1438"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'demo-bottom',
    category: 'Bottoms',
    color: '#00897B',
    graphic: (
      <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
        <path
          d="M24 14 H56 L60 66 H45 L40 36 L35 66 H20 Z"
          fill="#00897B"
          stroke="#1D1438"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const STEPS = [
  {
    num: '1',
    title: 'Add',
    text: 'Snap a photo of any piece. It resizes in your browser and tags itself with Gemini.',
    bg: 'bg-marigold/30',
  },
  {
    num: '2',
    title: 'Organise',
    text: 'Every item hangs on rails grouped by category, season, formality, and color.',
    bg: 'bg-teal/15',
  },
  {
    num: '3',
    title: 'Wear',
    text: 'Swipe through daily weather-aware outfits built from clothes you already own.',
    bg: 'bg-raspberry/15',
  },
];

export default function LandingPage() {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-3">
          <Link href="/" aria-label="MUSE Home">
            <MuseLogo size="md" />
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/contact"
              className="hidden sm:inline-block font-display text-xs font-bold text-ink/75 hover:text-plum underline-offset-4 hover:underline"
            >
              Contact &amp; Feedback
            </Link>
            <GoogleSignInButton label="Continue with Google" size="sm" />
          </div>
        </header>

        {/* Hero + swinging SVG wardrobe doors */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-14">
          <section className="text-center space-y-5">
            <span className="inline-block doodle-box-sm bg-marigold px-3.5 py-1 font-display text-xs font-bold text-ink">
              Your doodle virtual wardrobe
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-bold text-ink leading-[1.08] max-w-3xl mx-auto">
              Open your closet.<br />
              <span className="text-plum">Pick today&apos;s outfit fast.</span>
            </h1>
            <p className="text-base sm:text-lg font-semibold text-ink/75 max-w-xl mx-auto">
              Photograph the clothes you own, hang them on doodle rails, and get daily outfit picks
              matched to the weather.
            </p>
            <div className="pt-1">
              <GoogleSignInButton label="Continue with Google" size="lg" />
            </div>
          </section>

          {/* Animated Wardrobe Cabinet */}
          <section className="space-y-3">
            <div
              key={replayKey}
              className="relative max-w-2xl mx-auto doodle-box bg-[#F5ECFA] p-4 sm:p-6 overflow-hidden"
              style={{ perspective: 1100 }}
            >
              {/* Inside rail */}
              <div className="pt-4 pb-2 relative">
                <div className="doodle-rail w-full" aria-hidden="true" />
                <div className="grid grid-cols-3 gap-2 sm:gap-4 -mt-1.5 relative z-0">
                  {DEMO_ITEMS.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={{ y: -56, opacity: 0, rotate: idx % 2 === 0 ? -6 : 6 }}
                      animate={{ y: 0, opacity: 1, rotate: idx === 1 ? 1.5 : -1.5 }}
                      transition={{
                        delay: 0.45 + idx * 0.14,
                        type: 'spring',
                        stiffness: 180,
                        damping: 16,
                      }}
                    >
                      <GarmentCard
                        item={{ id: item.id, category: item.category, color: item.color }}
                        showHanger
                        compact
                        demoGraphic={item.graphic}
                      />
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Left wardrobe door */}
              <motion.svg
                viewBox="0 0 200 220"
                initial={{ rotateY: 0 }}
                animate={{ rotateY: -108 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 h-full z-20"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="194" height="214" rx="10" fill="#4A1D6E" stroke="#1D1438" strokeWidth="6" />
                <rect x="22" y="24" width="156" height="172" rx="8" fill="none" stroke="#FFFDF7" strokeWidth="3" strokeDasharray="8 6" opacity="0.55" />
                <circle cx="168" cy="110" r="10" fill="#FFB000" stroke="#1D1438" strokeWidth="4" />
              </motion.svg>

              {/* Right wardrobe door */}
              <motion.svg
                viewBox="0 0 200 220"
                initial={{ rotateY: 0 }}
                animate={{ rotateY: 108 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '100% 50%' }}
                className="pointer-events-none absolute inset-y-0 right-0 w-1/2 h-full z-20"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="194" height="214" rx="10" fill="#4A1D6E" stroke="#1D1438" strokeWidth="6" />
                <rect x="22" y="24" width="156" height="172" rx="8" fill="none" stroke="#FFFDF7" strokeWidth="3" strokeDasharray="8 6" opacity="0.55" />
                <circle cx="32" cy="110" r="10" fill="#FFB000" stroke="#1D1438" strokeWidth="4" />
              </motion.svg>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setReplayKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-plum hover:underline cursor-pointer"
              >
                <RotateCcw size={13} /> Replay doors
              </button>
            </div>
          </section>

          {/* Three steps */}
          <section className="grid sm:grid-cols-3 gap-5">
            {STEPS.map((step) => (
              <Card key={step.num} className={`${step.bg} space-y-2`}>
                <span className="inline-flex w-8 h-8 rounded-full bg-paper border-2 border-ink font-display font-bold items-center justify-center text-plum">
                  {step.num}
                </span>
                <h2 className="font-display text-2xl font-bold text-ink">{step.title}</h2>
                <p className="text-sm font-semibold text-ink/80 leading-relaxed">{step.text}</p>
              </Card>
            ))}
          </section>
        </main>

        <footer className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 border-t-2 border-dashed border-ink/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-bold text-ink/65">
          <div className="flex flex-wrap items-center gap-4">
            <span>MUSE — Built around the clothes you already own.</span>
            <Link href="/contact" className="text-plum underline hover:text-raspberry">
              Contact &amp; Feedback
            </Link>
          </div>
          <GoogleSignInButton label="Continue with Google" size="sm" />
        </footer>
      </div>
    </MotionConfig>
  );
}
