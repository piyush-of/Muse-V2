'use client';

import React, { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { GarmentCard } from '@/components/ui/GarmentCard';
import { TRAIT_LABELS } from '@/constants';

interface ProfileDNAProps {
  profile: {
    traits: Record<string, number>;
    topColors: string[];
    lastComputedAt: string;
    metrics: {
      acceptanceRate: number;
      totalDecisions: number;
      closetCount: number;
      wearEventsCount: number;
    };
    rediscoveryItem: {
      id: string;
      category: string;
      color: string;
      thumbnailUrl: string;
      photoUrl?: string;
    } | null;
  };
}

export default function ProfileDNA({ profile }: ProfileDNAProps) {
  const radarRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = radarRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const size = 280;
    canvas.width = size;
    canvas.height = size;
    const center = size / 2;
    const radius = 84;
    const axes = Object.keys(TRAIT_LABELS);
    const step = (Math.PI * 2) / axes.length;

    ctx.clearRect(0, 0, size, size);

    // Web rings
    for (let ring = 1; ring <= 4; ring++) {
      const r = radius * (ring / 4);
      ctx.strokeStyle = 'rgba(29, 20, 56, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      axes.forEach((_, i) => {
        const a = i * step - Math.PI / 2;
        const x = center + Math.cos(a) * r;
        const y = center + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.stroke();
    }

    // Spokes and labels (explicit hex colors since Canvas ignores CSS vars)
    axes.forEach((key, i) => {
      const a = i * step - Math.PI / 2;
      ctx.strokeStyle = 'rgba(29, 20, 56, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.lineTo(center + Math.cos(a) * radius, center + Math.sin(a) * radius);
      ctx.stroke();

      const [lo, hi] = TRAIT_LABELS[key] || ['', ''];
      ctx.fillStyle = '#1D1438';
      ctx.font = '700 10px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${lo}/${hi}`,
        center + Math.cos(a) * (radius + 32),
        center + Math.sin(a) * (radius + 22)
      );
    });

    // Style polygon
    ctx.fillStyle = 'rgba(229, 56, 109, 0.22)';
    ctx.strokeStyle = '#4A1D6E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    axes.forEach((key, i) => {
      const a = i * step - Math.PI / 2;
      const val = Math.max(0.1, Math.min(1, profile.traits[key] ?? 0.5));
      const x = center + Math.cos(a) * radius * val;
      const y = center + Math.sin(a) * radius * val;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dots
    axes.forEach((key, i) => {
      const a = i * step - Math.PI / 2;
      const val = Math.max(0.1, Math.min(1, profile.traits[key] ?? 0.5));
      ctx.fillStyle = '#FFB000';
      ctx.strokeStyle = '#1D1438';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(center + Math.cos(a) * radius * val, center + Math.sin(a) * radius * val, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }, [profile]);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-4xl font-bold text-ink">Style DNA</h1>
        <p className="text-sm font-semibold text-ink/70 mt-1">
          Built directly from your uploaded pieces and daily decisions.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Card className="flex flex-col items-center py-7">
          <p className="font-display text-sm font-bold text-plum mb-3">Trait Radar</p>
          <canvas ref={radarRef} className="w-[260px] h-[260px]" aria-label="Style DNA radar chart" />
        </Card>

        <div className="space-y-5">
          <Card className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="font-display text-3xl font-bold text-raspberry">
                {profile.metrics.totalDecisions > 0 ? `${profile.metrics.acceptanceRate}%` : '—'}
              </p>
              <p className="text-[11px] font-bold text-ink/70">Accepted</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-plum">{profile.metrics.closetCount}</p>
              <p className="text-[11px] font-bold text-ink/70">Pieces</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-teal">{profile.metrics.wearEventsCount}</p>
              <p className="text-[11px] font-bold text-ink/70">Wears</p>
            </div>
          </Card>

          <Card className="space-y-3">
            <p className="font-display text-sm font-bold text-plum">Trait Bars</p>
            {Object.entries(TRAIT_LABELS).map(([key, [lo, hi]]) => {
              const value = Math.max(0, Math.min(1, profile.traits[key] ?? 0.5));
              return (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-ink/80">
                    <span>{lo}</span>
                    <span>{hi}</span>
                  </div>
                  <div className="h-3 rounded-full border-2 border-ink bg-white overflow-hidden">
                    <div className="h-full bg-marigold" style={{ width: `${value * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </Card>

          {profile.topColors.length > 0 && (
            <Card className="space-y-3">
              <p className="font-display text-sm font-bold text-plum">Top Colors</p>
              <div className="flex h-8 rounded-xl border-2 border-ink overflow-hidden">
                {profile.topColors.map((hex) => (
                  <div key={hex} className="flex-1" style={{ backgroundColor: hex }} title={hex} />
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.topColors.map((hex) => (
                  <span
                    key={hex}
                    className="inline-flex items-center gap-1.5 text-xs font-mono font-bold bg-white border-2 border-ink rounded-full px-2 py-0.5"
                  >
                    <span className="w-3 h-3 rounded-full border border-ink" style={{ backgroundColor: hex }} />
                    {hex}
                  </span>
                ))}
              </div>
            </Card>
          )}

          {profile.rediscoveryItem && (
            <Card className="flex items-center gap-4 bg-marigold/20">
              <div className="w-24 shrink-0">
                <GarmentCard item={profile.rediscoveryItem} compact />
              </div>
              <div className="space-y-1">
                <span className="font-display text-xs font-bold uppercase text-raspberry">
                  Rediscover this
                </span>
                <p className="text-sm font-bold text-ink">
                  Your {profile.rediscoveryItem.category.toLowerCase()} is one of your least-worn
                  pieces.
                </p>
                <p className="text-xs text-ink/75">
                  Daily Capsule naturally boosts neglected items so everything gets worn.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
