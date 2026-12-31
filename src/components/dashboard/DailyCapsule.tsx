'use client';

import React, { useRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, useMotionValue, useTransform, useAnimation, useReducedMotion, type PanInfo } from 'framer-motion';
import { Check, X, Sparkles, RefreshCw, CalendarDays, Shirt } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GarmentCard } from '@/components/ui/GarmentCard';

const Dialog = dynamic(() => import('@/components/ui/Dialog').then((m) => m.Dialog), { ssr: false });
import { getTodayOutfits, acceptOutfit, rejectOutfit, regenerateTodayCapsule } from '@/actions/capsule';
import { getTodayContext, updateTodayContext } from '@/actions/context';
import { useCapsuleStore } from '@/store/capsuleStore';
import { GarmentDoodle, stylingTip } from '@/components/ui/GarmentDoodle';
import LiveSky from './LiveSky';
import type { Outfit } from '@/types';

export default function DailyCapsule({
  initialOutfits,
  initialContext = '',
}: {
  initialOutfits: Outfit[];
  initialContext?: string;
}) {
  const queryClient = useQueryClient();
  const prefersReduced = useReducedMotion();

  const { data, isError: outfitsError } = useQuery({
    queryKey: ['todayOutfits'],
    queryFn: async () => {
      const res = await getTodayOutfits();
      if (!res.success) throw new Error(res.error || 'Failed to load outfits');
      return res.outfits || [];
    },
    initialData: initialOutfits,
  });

  const { data: todayContext } = useQuery({
    queryKey: ['todayContext'],
    queryFn: async () => {
      const res = await getTodayContext();
      if (!res.success) throw new Error(res.error || 'Failed to load plan');
      return res.calendarEvent || '';
    },
    initialData: initialContext,
  });

  const outfits = data || [];
  const { acceptedOutfitId, setAcceptedOutfitId, reset } = useCapsuleStore();

  useEffect(() => {
    const alreadyAccepted = initialOutfits.find((o) => o.status === 'accepted');
    if (alreadyAccepted) setAcceptedOutfitId(alreadyAccepted.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [contextDraft, setContextDraft] = useState('');
  const [editingContext, setEditingContext] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  const activeOutfit = outfits.find((o) => o.status === 'pending') || null;
  const acceptedOutfit = outfits.find((o) => o.id === acceptedOutfitId) || null;

  const acceptMutation = useMutation({
    mutationFn: (outfitId: string) => acceptOutfit(outfitId),
    onSuccess: (res, outfitId) => {
      if (res.success) {
        setAcceptedOutfitId(outfitId);
        if (!prefersReduced) triggerConfetti();
        queryClient.invalidateQueries({ queryKey: ['todayOutfits'] });
      }
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ outfitId, reason }: { outfitId: string; reason: string }) =>
      rejectOutfit(outfitId, reason),
    onSuccess: (res) => {
      if (res.success) {
        setRejectOpen(false);
        setRejectReason('');
        setPendingId(null);
        queryClient.invalidateQueries({ queryKey: ['todayOutfits'] });
      }
    },
  });

  const contextMutation = useMutation({
    mutationFn: (calendarEvent: string) => updateTodayContext(calendarEvent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todayContext'] });
      setEditingContext(false);
    },
  });

  const regenerateMutation = useMutation({
    mutationFn: () => regenerateTodayCapsule(),
    onSuccess: (res) => {
      if (res.success) {
        reset();
        queryClient.invalidateQueries({ queryKey: ['todayOutfits'] });
      }
    },
  });

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], prefersReduced ? [0, 0] : [-12, 12]);
  const controls = useAnimation();

  const handleDragEnd = async (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!activeOutfit) return;
    if (info.offset.x > 110) {
      await controls.start({ x: prefersReduced ? 0 : 420, opacity: 0 });
      acceptMutation.mutate(activeOutfit.id);
    } else if (info.offset.x < -110) {
      await controls.start({ x: prefersReduced ? 0 : -420, opacity: 0 });
      setPendingId(activeOutfit.id);
      setRejectOpen(true);
    } else {
      controls.start({ x: 0, opacity: 1 });
    }
  };

  useEffect(() => {
    controls.set({ x: 0, opacity: 1 });
    x.set(0);
  }, [activeOutfit?.id, controls, x]);

  const triggerConfetti = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#4A1D6E', '#E5386D', '#FFB000', '#00897B', '#1D1438'];
    const particles = Array.from({ length: 80 }, () => ({
      x: canvas.width / 2,
      y: canvas.height * 0.65,
      vx: (Math.random() - 0.5) * 14,
      vy: -10 - Math.random() * 8,
      size: 5 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    const frame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.alpha -= 0.016;
        if (p.alpha > 0) {
          alive = true;
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
      ctx.globalAlpha = 1;
      if (alive) rafRef.current = requestAnimationFrame(frame);
    };
    frame();
  };

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const actionError =
    outfitsError
      ? 'Could not refresh outfits. Please try again.'
      : acceptMutation.error?.message ||
        rejectMutation.error?.message ||
        regenerateMutation.error?.message ||
        contextMutation.error?.message ||
        null;

  return (
    <div className="relative flex flex-col items-center gap-6">
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50 w-full h-full" />

      <LiveSky
        onPlan={async (plan) => {
          await contextMutation.mutateAsync(plan);
          if (!acceptedOutfit) regenerateMutation.mutate();
        }}
      />

      {actionError && (
        <p className="w-full max-w-md text-xs font-bold text-raspberry doodle-box-sm bg-raspberry/10 px-3 py-2">
          {actionError}
        </p>
      )}

      {/* Daily plan note */}
      <div className="w-full max-w-md">
        {editingContext ? (
          <div className="flex gap-2">
            <input
              autoFocus
              value={contextDraft}
              onChange={(e) => setContextDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') contextMutation.mutate(contextDraft);
                if (e.key === 'Escape') setEditingContext(false);
              }}
              placeholder="Today's plan? e.g. coffee, presentation, rain..."
              className="doodle-input flex-1 text-sm px-3 py-2"
            />
            <Button size="sm" onClick={() => contextMutation.mutate(contextDraft)}>
              Save
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setContextDraft(todayContext || '');
                setEditingContext(true);
              }}
              className="flex-1 flex items-center gap-2 text-xs font-bold text-ink/80 doodle-input px-3 py-2 text-left min-w-0 cursor-pointer hover:bg-marigold/15"
            >
              <CalendarDays size={14} className="shrink-0 text-plum" />
              <span className="truncate">{todayContext || "Add today's plan (optional)"}</span>
            </button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => regenerateMutation.mutate()}
              disabled={regenerateMutation.isPending}
              title="Regenerate today's capsule"
            >
              <RefreshCw size={14} className={regenerateMutation.isPending ? 'animate-spin' : ''} />
            </Button>
          </div>
        )}
      </div>

      {acceptedOutfit ? (
        <Card className="w-full max-w-md text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-full bg-marigold border-[2.5px] border-ink flex items-center justify-center text-ink">
            <Sparkles size={24} />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold text-plum">Look picked!</h2>
            <p className="text-xs font-semibold text-ink/75 mt-1">Logged to your wear history.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {acceptedOutfit.garments?.map((g) => (
              <GarmentCard key={g.id} item={g} compact />
            ))}
          </div>
          <p className="text-sm font-semibold text-ink/85 italic">&ldquo;{acceptedOutfit.reasoning}&rdquo;</p>
          <Button variant="outline" size="sm" onClick={() => setAcceptedOutfitId(null)} className="w-full">
            Back to deck
          </Button>
        </Card>
      ) : activeOutfit ? (
        <div id="capsule-deck" data-tour="capsule" className="w-full max-w-md flex flex-col items-center gap-5">
          <div className="relative w-full">
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={handleDragEnd}
              animate={controls}
              style={{ x, rotate }}
              className="cursor-grab active:cursor-grabbing relative z-10 will-change-transform touch-pan-y"
            >
              <Card className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {activeOutfit.garments?.length ? (
                    activeOutfit.garments.map((g) => <GarmentCard key={g.id} item={g} compact />)
                  ) : (
                    <div className="col-span-2 py-10 text-center text-ink/60">
                      <Shirt size={24} className="mx-auto mb-2" />
                      <p className="text-xs font-bold">Add clothes to build looks.</p>
                    </div>
                  )}
                </div>

                {activeOutfit.garments?.filter((g) => g.category === 'Tops').map((g) => (
                  <div key={g.id} className="flex items-center gap-3">
                    <div className="w-14 h-14 shrink-0"><GarmentDoodle category={g.category} color={g.color} /></div>
                    <p className="text-xs font-bold">{stylingTip(g.color)}</p>
                  </div>
                ))}

                <div className="border-t-2 border-dashed border-ink/20 pt-3">
                  <p className="font-display text-xs font-bold text-teal uppercase">Why this works</p>
                  <p className="text-sm font-semibold text-ink mt-1 leading-snug">
                    &ldquo;{activeOutfit.reasoning}&rdquo;
                  </p>
                </div>
              </Card>
            </motion.div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              onClick={() => {
                setPendingId(activeOutfit.id);
                setRejectOpen(true);
              }}
              aria-label="Skip outfit"
              className="w-14 h-14 rounded-full p-0"
            >
              <X size={22} className="text-raspberry" />
            </Button>
            <Button
              onClick={() => acceptMutation.mutate(activeOutfit.id)}
              disabled={acceptMutation.isPending}
              aria-label="Wear outfit"
              className="w-16 h-16 rounded-full p-0 bg-teal text-paper"
            >
              <Check size={26} />
            </Button>
          </div>
          <p className="text-xs font-bold text-ink/60">Swipe left to skip · right to wear</p>
        </div>
      ) : (
        <Card className="w-full max-w-md text-center space-y-4 py-10">
          <Shirt size={28} className="mx-auto text-plum" />
          <h2 className="font-display text-2xl font-bold text-ink">
            {outfits.length === 0 ? 'Add a few clothes first' : 'All done for today'}
          </h2>
          <p className="text-sm text-ink/75">
            {outfits.length === 0
              ? 'Head to Closet and snap a few pieces so MUSE can compile daily outfits.'
              : 'You reviewed every suggestion for today. Regenerate if your plans changed.'}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => regenerateMutation.mutate()}
            disabled={regenerateMutation.isPending}
          >
            <RefreshCw size={14} className={`mr-1.5 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
            Regenerate capsule
          </Button>
        </Card>
      )}

      <Dialog
        open={rejectOpen}
        onOpenChange={(open) => {
          setRejectOpen(open);
          if (!open) {
            controls.start({ x: 0, opacity: 1 });
            setPendingId(null);
          }
        }}
        title="Skip this combo?"
        description="Tell MUSE why so tomorrow's picks fit better."
      >
        <div className="space-y-4">
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Too warm for a jacket, not feeling this color..."
            className="doodle-input w-full h-24 p-3 text-sm"
          />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setRejectOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={() =>
                pendingId && rejectMutation.mutate({ outfitId: pendingId, reason: rejectReason })
              }
              loading={rejectMutation.isPending}
              className="flex-1"
            >
              Skip &amp; log
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
