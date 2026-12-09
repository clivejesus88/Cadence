function SkeletonBlock({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-2xl bg-white/[0.08] ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page" className="px-5 pb-8 pt-8 lg:px-8 lg:pt-10">
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <SkeletonBlock className="h-2.5 w-24 rounded-full" />
          <SkeletonBlock className="h-8 w-40 rounded-xl" />
        </div>
        <SkeletonBlock className="h-11 w-11 rounded-full" />
      </div>

      <div className="mt-8 space-y-4">
        <SkeletonBlock className="h-36 w-full rounded-3xl" />
        <SkeletonBlock className="h-24 w-full rounded-2xl" />
        <div className="space-y-2.5 pt-2">
          <SkeletonBlock className="h-16 w-full rounded-2xl" />
          <SkeletonBlock className="h-16 w-full rounded-2xl" />
          <SkeletonBlock className="h-16 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function FullPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-ink-950 px-6 py-10"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-sky-500/10 blur-[100px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-ember-500/10 blur-[100px]" />
      <div className="relative w-full max-w-sm space-y-8">
        <div className="flex justify-center">
          <SkeletonBlock className="h-12 w-36 rounded-full" />
        </div>
        <SkeletonBlock className="h-72 w-full rounded-[2rem]" />
        <div className="space-y-3 px-4">
          <SkeletonBlock className="mx-auto h-7 w-3/4 rounded-xl" />
          <SkeletonBlock className="mx-auto h-4 w-full rounded-full" />
          <SkeletonBlock className="mx-auto h-4 w-4/5 rounded-full" />
        </div>
        <SkeletonBlock className="h-14 w-full rounded-full" />
      </div>
    </div>
  );
}
