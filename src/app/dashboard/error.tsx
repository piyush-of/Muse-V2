'use client';

export default function DashboardError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="doodle-box max-w-md mx-auto p-6 text-center space-y-4">
      <h2 className="font-display text-2xl font-bold text-raspberry">Something went sideways</h2>
      <p className="text-sm font-semibold text-ink/75">{error.message || 'Could not load this view.'}</p>
      <button onClick={reset} className="doodle-btn bg-marigold px-4 py-2 font-display text-sm font-bold cursor-pointer">
        Try again
      </button>
    </div>
  );
}
