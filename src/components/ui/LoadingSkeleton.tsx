function SkeletonBlock({ className }: { className: string }) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-2xl ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page" className="px-5 pb-8 pt-7 lg:px-8 lg:pt-9">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-12 w-12 shrink-0 rounded-2xl" />
          <div className="space-y-2.5">
            <SkeletonBlock className="h-2.5 w-20 rounded-full" />
            <SkeletonBlock className="h-7 w-36 rounded-xl" />
          </div>
        </div>
        <SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" />
      </header>

      <div className="mt-7 grid gap-4 lg:grid-cols-2 lg:gap-6">
        <section className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-gradient-to-br from-white/[0.045] to-white/[0.015] p-5 lg:col-span-2 lg:p-6">
          <div className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-ember-400/[0.045] blur-3xl" />
          <div className="relative flex items-center gap-5">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border border-white/[0.08] p-2">
              <div className="flex h-full w-full items-center justify-center rounded-full border border-white/[0.06]">
                <SkeletonBlock className="h-8 w-12 rounded-lg" />
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-3">
              <SkeletonBlock className="h-2.5 w-24 rounded-full" />
              <SkeletonBlock className="h-5 w-3/4 rounded-lg" />
              <SkeletonBlock className="h-2 w-full rounded-full" />
              <SkeletonBlock className="h-2 w-2/3 rounded-full" />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/[0.06] bg-white/[0.018] p-4">
          <div className="mb-5 flex items-center justify-between">
            <SkeletonBlock className="h-4 w-24 rounded-lg" />
            <SkeletonBlock className="h-3 w-12 rounded-full" />
          </div>
          <div className="flex h-24 items-end justify-between gap-2 px-1">
            <SkeletonBlock className="h-8 w-full rounded-t-lg rounded-b-sm" />
            <SkeletonBlock className="h-14 w-full rounded-t-lg rounded-b-sm" />
            <SkeletonBlock className="h-11 w-full rounded-t-lg rounded-b-sm" />
            <SkeletonBlock className="h-20 w-full rounded-t-lg rounded-b-sm" />
            <SkeletonBlock className="h-12 w-full rounded-t-lg rounded-b-sm" />
            <SkeletonBlock className="h-16 w-full rounded-t-lg rounded-b-sm" />
            <SkeletonBlock className="h-10 w-full rounded-t-lg rounded-b-sm" />
          </div>
        </section>

        <section className="rounded-3xl border border-white/[0.06] bg-white/[0.018] p-4">
          <div className="mb-4 flex items-center justify-between">
            <SkeletonBlock className="h-4 w-20 rounded-lg" />
            <SkeletonBlock className="h-3 w-14 rounded-full" />
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 rounded-2xl bg-white/[0.025] p-3">
              <SkeletonBlock className="h-8 w-8 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-3.5 w-3/4 rounded-md" />
                <SkeletonBlock className="h-2.5 w-1/2 rounded-full" />
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/[0.025] p-3">
              <SkeletonBlock className="h-8 w-8 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-3.5 w-2/3 rounded-md" />
                <SkeletonBlock className="h-2.5 w-2/5 rounded-full" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export function FullPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-ink-950 px-5 py-8 sm:px-8"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-sky-500/[0.08] blur-[110px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-ember-500/[0.08] blur-[110px]" />

      <div className="relative grid w-full max-w-5xl items-center gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-14">
        <div className="relative mx-auto flex aspect-[1.1/1] w-full max-w-md items-center justify-center overflow-hidden rounded-[2rem] border border-white/[0.07] bg-gradient-to-br from-white/[0.055] via-white/[0.02] to-ink-950">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(251,146,60,0.12),transparent_55%)]" />
          <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-white/[0.11] p-3">
            <div className="flex h-full w-full items-center justify-center rounded-full border border-white/[0.07]">
              <div className="space-y-3">
                <SkeletonBlock className="mx-auto h-8 w-20 rounded-lg" />
                <SkeletonBlock className="mx-auto h-2.5 w-14 rounded-full" />
              </div>
            </div>
          </div>
          <SkeletonBlock className="absolute bottom-5 left-5 h-2.5 w-24 rounded-full" />
          <SkeletonBlock className="absolute right-5 top-5 h-9 w-9 rounded-full" />
        </div>

        <div className="mx-auto w-full max-w-md space-y-7 text-center md:text-left">
          <div className="space-y-3">
            <SkeletonBlock className="mx-auto h-2.5 w-28 rounded-full md:mx-0" />
            <SkeletonBlock className="mx-auto h-9 w-3/4 rounded-xl md:mx-0" />
            <div className="space-y-2 pt-1">
              <SkeletonBlock className="mx-auto h-3 w-full rounded-full md:mx-0" />
              <SkeletonBlock className="mx-auto h-3 w-5/6 rounded-full md:mx-0" />
            </div>
          </div>
          <div className="flex justify-center gap-1.5 md:justify-start">
            <SkeletonBlock className="h-1.5 w-5 rounded-full" />
            <SkeletonBlock className="h-1.5 w-1.5 rounded-full" />
            <SkeletonBlock className="h-1.5 w-1.5 rounded-full" />
            <SkeletonBlock className="h-1.5 w-1.5 rounded-full" />
          </div>
          <SkeletonBlock className="h-14 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
