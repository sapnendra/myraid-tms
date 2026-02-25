'use client';

/**
 * Skeleton primitives and composed skeletons used across the app.
 */

/* ─── Base shimmer block ─────────────────────────────────────────────────── */
export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-lg bg-surface-card relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/5 before:to-transparent ${className}`}
    />
  );
}

/* ─── Single task card skeleton ──────────────────────────────────────────── */
export function TaskCardSkeleton() {
  return (
    <div className="rounded-2xl border border-surface-border bg-surface-card p-5 flex flex-col gap-3">
      {/* Status badge */}
      <SkeletonBlock className="h-5 w-20 rounded-full" />
      {/* Title */}
      <SkeletonBlock className="h-4 w-4/5" />
      <SkeletonBlock className="h-4 w-3/5" />
      {/* Description */}
      <SkeletonBlock className="h-3 w-full mt-1" />
      <SkeletonBlock className="h-3 w-2/3" />
      {/* Footer row */}
      <div className="flex justify-between items-center mt-2">
        <SkeletonBlock className="h-3 w-24" />
        <div className="flex gap-2">
          <SkeletonBlock className="h-7 w-14 rounded-lg" />
          <SkeletonBlock className="h-7 w-14 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

/* ─── Dashboard grid skeleton ─────────────────────────────────────────────── */
export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-surface animate-fade-in">
      {/* Navbar skeleton */}
      <header className="sticky top-0 z-40 border-b border-surface-border bg-surface/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <SkeletonBlock className="w-8 h-8 rounded-lg" />
            <SkeletonBlock className="w-20 h-4" />
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <SkeletonBlock className="w-7 h-7 rounded-full" />
              <SkeletonBlock className="w-28 h-4" />
            </div>
            <SkeletonBlock className="w-20 h-8 rounded-xl" />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex flex-col gap-2">
            <SkeletonBlock className="h-7 w-32" />
            <SkeletonBlock className="h-4 w-24" />
          </div>
          <SkeletonBlock className="h-10 w-32 rounded-xl" />
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <SkeletonBlock className="flex-1 h-10 rounded-xl" />
          <SkeletonBlock className="w-40 h-10 rounded-xl" />
        </div>

        {/* Task grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <TaskCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}

/* ─── App-level init skeleton (shown by AuthContext while /me resolves) ───── */
export function AppInitSkeleton() {
  return (
    <div className="min-h-screen bg-surface animate-fade-in">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-surface-border bg-surface/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SkeletonBlock className="w-8 h-8 rounded-lg" />
            <SkeletonBlock className="w-16 h-4" />
          </div>
          <SkeletonBlock className="w-20 h-8 rounded-xl" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex flex-col gap-2">
            <SkeletonBlock className="h-7 w-32" />
            <SkeletonBlock className="h-4 w-20" />
          </div>
          <SkeletonBlock className="h-10 w-28 rounded-xl" />
        </div>
        <div className="flex gap-3 mb-6">
          <SkeletonBlock className="flex-1 h-10 rounded-xl" />
          <SkeletonBlock className="w-40 h-10 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <TaskCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
