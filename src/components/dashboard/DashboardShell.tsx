'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { LogOut, Layers, Shirt, Compass, Sparkles, Menu, X, HelpCircle, MessageSquare } from 'lucide-react';
import { MotionConfig } from 'framer-motion';
import { getClientAuth } from '@/lib/firebase-client';
import { updateUserLocation } from '@/actions/settings';
import { MuseLogo } from '@/components/ui/MuseLogo';
import OnboardingTour, { startOnboardingTour } from './OnboardingTour';

interface DashboardShellProps {
  user: {
    id: string;
    email: string;
    name?: string | null;
  };
  hasLocation?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Today', icon: Layers, tour: 'nav-today' },
  { href: '/dashboard/closet', label: 'Closet', icon: Shirt, tour: 'nav-closet' },
  { href: '/dashboard/discover', label: 'Discover', icon: Compass, tour: 'nav-discover' },
  { href: '/dashboard/profile', label: 'Style DNA', icon: Sparkles, tour: 'nav-profile' },
];

export default function DashboardShell({
  user,
  hasLocation = false,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // One-time best-effort geolocation for local weather in daily capsule
  useEffect(() => {
    if (hasLocation || !('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateUserLocation(pos.coords.latitude, pos.coords.longitude).catch(() => {});
      },
      () => {},
      { timeout: 8000 }
    );
  }, [hasLocation]);

  const handleSignOut = async () => {
    try {
      await fetch('/api/session', { method: 'DELETE' });
      await signOut(getClientAuth()).catch(() => {});
    } finally {
      router.push('/');
      router.refresh();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col md:flex-row">
        {/* Mobile header */}
        <header className="md:hidden sticky top-0 z-50 flex items-center justify-between px-4 py-3 bg-paper border-b-[2.5px] border-ink">
          <Link href="/dashboard" aria-label="MUSE Dashboard">
            <MuseLogo size="sm" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="w-9 h-9 doodle-btn bg-paper flex items-center justify-center"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </header>

        {/* Sidebar */}
        <aside
          className={`fixed md:sticky top-0 left-0 bottom-0 z-40 w-60 h-screen bg-paper border-r-[2.5px] border-ink p-5 flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="space-y-7">
            <Link href="/dashboard" aria-label="MUSE Dashboard">
              <MuseLogo size="md" />
            </Link>

            <nav className="space-y-2" aria-label="Dashboard navigation">
              {NAV_ITEMS.map(({ href, label, icon: Icon, tour }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    data-tour={tour}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 font-display text-sm font-bold transition-colors ${
                      active
                        ? 'doodle-btn bg-plum text-paper'
                        : 'rounded-xl text-ink hover:bg-marigold/25'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t-2 border-dashed border-ink/25 space-y-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  startOnboardingTour();
                }}
                className="flex-1 rounded-xl border-2 border-ink/20 hover:border-ink px-2.5 py-1.5 font-display text-[11px] font-bold text-ink flex items-center justify-center gap-1.5 cursor-pointer hover:bg-marigold/20 transition-colors"
              >
                <HelpCircle size={13} className="text-plum" />
                <span>Take Tour</span>
              </button>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 rounded-xl border-2 border-ink/20 hover:border-ink px-2.5 py-1.5 font-display text-[11px] font-bold text-ink flex items-center justify-center gap-1.5 hover:bg-teal/15 transition-colors"
              >
                <MessageSquare size={13} className="text-teal" />
                <span>Contact</span>
              </Link>
            </div>
            <div className="px-1 overflow-hidden">
              <p className="font-display text-sm font-bold text-ink truncate">
                {user.name || user.email.split('@')[0]}
              </p>
              <p className="text-xs text-ink/65 truncate">{user.email}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full doodle-btn bg-paper hover:bg-raspberry/15 text-ink px-4 py-2 font-display text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-ink/35 z-30 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <main className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-8">{children}</main>
      </div>
      <OnboardingTour />
    </MotionConfig>
  );
}
