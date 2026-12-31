import Link from 'next/link';
import { ArrowLeft, Code2, ExternalLink, Briefcase, Globe, Mail } from 'lucide-react';
import { MuseLogo } from '@/components/ui/MuseLogo';
import { Card, CardTitle, CardDescription } from '@/components/ui/Card';
import FeedbackForm from '@/components/contact/FeedbackForm';

export const metadata = {
  title: 'Contact & Feedback — MUSE',
  description: 'Meet the developer behind MUSE and share suggestions, bug reports, or feedback.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-3">
        <Link href="/" aria-label="MUSE Home">
          <MuseLogo size="md" />
        </Link>
        <Link
          href="/dashboard"
          className="doodle-btn bg-paper px-3.5 py-2 font-display text-xs font-bold text-ink inline-flex items-center gap-1.5"
        >
          <ArrowLeft size={14} />
          Back to App
        </Link>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
        <div className="space-y-2">
          <span className="inline-block doodle-box-sm bg-marigold px-3 py-1 font-display text-xs font-bold text-ink">
            Contact &amp; Feedback
          </span>
          <h1 className="font-display text-4xl font-bold text-ink">Say hello or share feedback</h1>
          <p className="text-sm font-semibold text-ink/75 max-w-2xl">
            Have an idea to make MUSE sharper, spotted a bug, or want to connect with the developer?
            Drop a note below.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6 items-start">
          {/* About the Developer */}
          <Card className="lg:col-span-2 space-y-5 bg-[#F5ECFA]">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-2xl bg-plum text-paper border-[2.5px] border-ink shadow-[2px_2px_0_#1D1438] flex items-center justify-center shrink-0">
                <Code2 size={22} />
              </span>
              <div>
                <p className="font-display text-xs font-bold uppercase text-plum">About the Developer</p>
                <h2 className="font-display text-2xl font-bold text-ink">Piyush</h2>
              </div>
            </div>

            <p className="text-sm font-semibold text-ink/80 leading-relaxed">
              Full-stack developer building MUSE v2 — a playful, weather-aware virtual wardrobe
              powered by Next.js, Prisma, Gemini AI, and Open-Meteo.
            </p>

            <div className="space-y-2.5 pt-2 border-t-2 border-dashed border-ink/20">
              <a
                href="https://github.com/piyush-of"
                target="_blank"
                rel="noopener noreferrer"
                className="doodle-box-sm bg-paper px-3.5 py-2.5 flex items-center gap-3 text-xs font-bold text-ink hover:bg-marigold/25 transition-colors"
              >
                <ExternalLink size={16} className="text-plum shrink-0" />
                <span>GitHub — github.com/piyush-of</span>
              </a>

              <a
                href="mailto:piyush.kumawat0412@gmail.com"
                className="doodle-box-sm bg-paper px-3.5 py-2.5 flex items-center gap-3 text-xs font-bold text-ink hover:bg-marigold/25 transition-colors"
              >
                <Mail size={16} className="text-raspberry shrink-0" />
                <span>piyush.kumawat0412@gmail.com</span>
              </a>

              <div className="doodle-box-sm bg-paper/70 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-bold text-ink/60">
                <span className="flex items-center gap-3">
                  <Briefcase size={16} className="text-teal shrink-0" />
                  <span>LinkedIn</span>
                </span>
                <span className="text-[11px]">Add profile URL</span>
              </div>

              <div className="doodle-box-sm bg-paper/70 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-bold text-ink/60">
                <span className="flex items-center gap-3">
                  <Globe size={16} className="text-plum shrink-0" />
                  <span>Portfolio</span>
                </span>
                <span className="text-[11px]">Add website URL</span>
              </div>
            </div>
          </Card>

          {/* Contact & Feedback Form */}
          <Card className="lg:col-span-3 space-y-4">
            <div>
              <CardTitle>Send a message</CardTitle>
              <CardDescription>
                Suggest a feature, report a bug, or share general thoughts.
              </CardDescription>
            </div>
            <FeedbackForm />
          </Card>
        </div>
      </main>
    </div>
  );
}
