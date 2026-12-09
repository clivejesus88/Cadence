import type { CSSProperties } from 'react';

export type PageSkeletonVariant =
  | 'home'
  | 'focus'
  | 'shared'
  | 'planner'
  | 'insights'
  | 'leaderboard'
  | 'blocking'
  | 'profile'
  | 'legal';

function SkeletonBlock({ className, style }: { className: string; style?: CSSProperties }) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-2xl ${className}`} style={style} />;
}

function SkeletonHeader({
  back = false,
  avatar = false,
  action = false
}: {
  back?: boolean;
  avatar?: boolean;
  action?: boolean;
}) {
  return (
    <header className="flex items-center justify-between gap-4 lg:col-span-2">
      <div className="flex min-w-0 items-center gap-3">
        {back && <SkeletonBlock className="h-9 w-9 shrink-0 rounded-full" />}
        {avatar && <SkeletonBlock className="h-14 w-14 shrink-0 rounded-2xl" />}
        <div className="space-y-2.5">
          <SkeletonBlock className="h-2.5 w-20 rounded-full" />
          <SkeletonBlock className="h-7 w-36 rounded-xl" />
        </div>
      </div>
      {action && <SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" />}
    </header>
  );
}

function SkeletonRows({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex items-center gap-3 rounded-2xl border border-white/[0.045] bg-white/[0.018] p-3.5">
          <SkeletonBlock className="h-9 w-9 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className={`h-3.5 rounded-md ${index === 1 ? 'w-2/3' : 'w-3/4'}`} />
            <SkeletonBlock className="h-2.5 w-1/2 rounded-full" />
          </div>
          <SkeletonBlock className="h-5 w-5 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function HomeSkeleton() {
  return (
    <>
      <header className="flex items-center justify-between gap-4 lg:col-span-2">
        <div className="flex min-w-0 items-center gap-3">
          <SkeletonBlock className="h-16 w-16 shrink-0 rounded-2xl" />
          <div className="space-y-2.5">
            <SkeletonBlock className="h-2.5 w-20 rounded-full" />
            <SkeletonBlock className="h-8 w-32 rounded-xl" />
            <SkeletonBlock className="h-2.5 w-24 rounded-full" />
          </div>
        </div>
        <div className="space-y-2">
          <SkeletonBlock className="ml-auto h-6 w-8 rounded-md" />
          <SkeletonBlock className="h-2 w-14 rounded-full" />
        </div>
      </header>
      <section className="relative mt-6 overflow-hidden rounded-[28px] border border-white/[0.07] bg-gradient-to-br from-white/[0.045] to-white/[0.015] p-5 lg:col-span-2 lg:mt-0 lg:p-6">
        <div className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-ember-400/[0.045] blur-3xl" />
        <div className="relative flex items-center gap-3.5">
          <SkeletonBlock className="h-11 w-11 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <SkeletonBlock className="h-2.5 w-24 rounded-full" />
            <SkeletonBlock className="h-4 w-44 max-w-full rounded-md" />
          </div>
          <SkeletonBlock className="h-7 w-16 shrink-0 rounded-full" />
        </div>
        <div className="relative mt-6 flex items-end gap-3">
          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-2.5 w-20 rounded-full" />
            <SkeletonBlock className="h-1.5 w-full rounded-full" />
          </div>
          <SkeletonBlock className="h-3 w-16 shrink-0 rounded-full" />
        </div>
      </section>
      <section className="mt-6 lg:mt-0">
        <div className="mb-3 flex items-center justify-between">
          <SkeletonBlock className="h-4 w-20 rounded-lg" />
          <SkeletonBlock className="h-3 w-14 rounded-full" />
        </div>
        <div className="flex h-32 items-end justify-between gap-2 rounded-2xl border border-white/[0.05] bg-white/[0.018] p-4">
          {[7, 12, 9, 16, 11, 14, 8].map((height, index) => (
            <SkeletonBlock key={index} className="w-full rounded-t-lg rounded-b-sm" style={{ height: `${height * 4}px` }} />
          ))}
        </div>
      </section>
      <section className="mt-6 lg:mt-0">
        <div className="mb-3 flex items-center justify-between">
          <SkeletonBlock className="h-4 w-16 rounded-lg" />
          <SkeletonBlock className="h-3 w-14 rounded-full" />
        </div>
        <SkeletonRows count={2} />
      </section>
    </>
  );
}

function FocusSkeleton() {
  return (
    <>
      <SkeletonHeader />
      <div className="mt-8 flex flex-col items-center">
        <div className="flex h-56 w-56 items-center justify-center rounded-full border border-white/[0.08] p-3">
          <div className="flex h-full w-full items-center justify-center rounded-full border border-ember-400/10">
            <div className="space-y-3">
              <SkeletonBlock className="mx-auto h-10 w-24 rounded-xl" />
              <SkeletonBlock className="mx-auto h-2.5 w-16 rounded-full" />
            </div>
          </div>
        </div>
        <SkeletonBlock className="mt-4 h-2.5 w-36 rounded-full" />
        <div className="mt-5 flex gap-2">
          {[0, 1, 2, 3].map((item) => <SkeletonBlock key={item} className="h-9 w-14 rounded-full" />)}
        </div>
      </div>
      <SkeletonBlock className="mt-8 h-14 w-full rounded-full" />
      <SkeletonBlock className="mt-3 h-12 w-full rounded-full" />
      <SkeletonRows count={2} />
    </>
  );
}

function SharedSkeleton() {
  return (
    <>
      <div className="mb-5 flex items-center gap-3">
        <SkeletonBlock className="h-9 w-9 shrink-0 rounded-full" />
        <div className="space-y-2.5">
          <SkeletonBlock className="h-2.5 w-20 rounded-full" />
          <SkeletonBlock className="h-7 w-40 rounded-xl" />
        </div>
      </div>
      <section className="overflow-hidden rounded-[28px] border border-white/[0.07] bg-gradient-to-br from-white/[0.045] to-white/[0.015]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div className="space-y-2">
            <SkeletonBlock className="h-4 w-40 rounded-md" />
            <SkeletonBlock className="h-2.5 w-24 rounded-full" />
          </div>
          <SkeletonBlock className="h-3 w-3 rounded-full" />
        </div>
        <div className="flex flex-col items-center px-5 py-8">
          <div className="flex h-48 w-48 items-center justify-center rounded-full border border-ember-400/10 p-3">
            <div className="flex h-full w-full items-center justify-center rounded-full border border-white/[0.07]">
              <SkeletonBlock className="h-9 w-24 rounded-xl" />
            </div>
          </div>
          <div className="mt-5 flex -space-x-2">
            {[0, 1, 2].map((item) => <SkeletonBlock key={item} className="h-9 w-9 rounded-full border-2 border-ink-950" />)}
          </div>
        </div>
        <div className="border-t border-white/[0.06] p-5">
          <SkeletonBlock className="mb-4 h-3 w-28 rounded-full" />
          <SkeletonRows count={2} />
        </div>
      </section>
    </>
  );
}

function PlannerSkeleton() {
  return (
    <>
      <SkeletonHeader action />
      <section className="mt-7">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <SkeletonBlock className="h-5 w-20 rounded-lg" />
            <SkeletonBlock className="h-3 w-44 rounded-full" />
          </div>
          <SkeletonBlock className="h-3 w-10 rounded-full" />
        </div>
        <SkeletonBlock className="mt-4 h-1 w-full rounded-full" />
      </section>
      <section className="mt-5">
        <SkeletonRows count={3} />
      </section>
      <section className="mt-8 border-t border-white/[0.06] pt-6">
        <SkeletonBlock className="mb-4 h-3 w-24 rounded-full" />
        <SkeletonRows count={2} />
      </section>
    </>
  );
}

function InsightsSkeleton() {
  return (
    <>
      <SkeletonHeader />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="rounded-2xl border border-white/[0.06] bg-white/[0.018] p-4">
            <SkeletonBlock className="h-8 w-8 rounded-xl" />
            <SkeletonBlock className="mt-4 h-5 w-20 rounded-md" />
            <SkeletonBlock className="mt-2 h-2.5 w-24 rounded-full" />
          </div>
        ))}
      </div>
      <section className="mt-6 rounded-3xl border border-white/[0.06] bg-white/[0.018] p-4 lg:mt-0">
        <div className="mb-5 flex items-center justify-between">
          <div className="space-y-2">
            <SkeletonBlock className="h-4 w-28 rounded-md" />
            <SkeletonBlock className="h-2.5 w-36 rounded-full" />
          </div>
          <SkeletonBlock className="h-8 w-28 rounded-full" />
        </div>
        <div className="flex h-40 items-end justify-between gap-2 px-1">
          {[6, 12, 8, 15, 10, 14, 9].map((height, index) => (
            <SkeletonBlock key={index} className="w-full rounded-t-lg rounded-b-sm" style={{ height: `${height * 4}px` }} />
          ))}
        </div>
      </section>
      <section className="mt-6 lg:mt-0">
        <SkeletonBlock className="mb-3 h-4 w-24 rounded-md" />
        <div className="rounded-3xl border border-white/[0.06] bg-white/[0.018] p-4">
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 28 }, (_, index) => (
              <SkeletonBlock key={index} className="aspect-square rounded-md" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function LeaderboardSkeleton() {
  return (
    <>
      <SkeletonHeader back />
      <section className="mt-6 rounded-[28px] border border-white/[0.07] bg-white/[0.02] p-5">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-11 w-11 rounded-full" />
          <div className="space-y-2">
            <SkeletonBlock className="h-2.5 w-28 rounded-full" />
            <SkeletonBlock className="h-4 w-36 rounded-md" />
          </div>
        </div>
        <SkeletonBlock className="mt-5 h-3 w-full rounded-full" />
        <div className="mt-5 grid grid-cols-5 gap-2">
          {[0, 1, 2, 3, 4].map((item) => <SkeletonBlock key={item} className="h-9 rounded-xl" />)}
        </div>
      </section>
      <section className="mt-5 rounded-[28px] border border-white/[0.07] bg-white/[0.02] p-5">
        <SkeletonBlock className="h-4 w-40 rounded-md" />
        <SkeletonBlock className="mt-2 h-3 w-full rounded-full" />
        <SkeletonBlock className="mt-2 h-3 w-2/3 rounded-full" />
        <SkeletonBlock className="mt-5 h-11 w-full rounded-xl" />
        <SkeletonBlock className="mt-3 h-10 w-28 rounded-full" />
      </section>
      <section className="mt-7">
        <SkeletonBlock className="mb-3 h-3 w-24 rounded-full" />
        <SkeletonRows count={4} />
      </section>
    </>
  );
}

function BlockingSkeleton() {
  return (
    <>
      <SkeletonHeader back />
      <div className="mt-3 space-y-2">
        <SkeletonBlock className="h-3 w-full rounded-full" />
        <SkeletonBlock className="h-3 w-4/5 rounded-full" />
      </div>
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <SkeletonBlock className="h-4 w-16 rounded-md" />
          <SkeletonBlock className="h-8 w-24 rounded-full" />
        </div>
        <SkeletonRows count={3} />
      </section>
    </>
  );
}

function ProfileSkeleton() {
  return (
    <>
      <SkeletonHeader back />
      <div className="mt-6 flex items-center gap-3.5 lg:col-span-2">
        <SkeletonBlock className="h-[4.25rem] w-16 shrink-0 rounded-2xl" />
        <div className="flex-1 space-y-2.5">
          <SkeletonBlock className="h-6 w-36 rounded-xl" />
          <SkeletonBlock className="h-3 w-28 rounded-full" />
        </div>
      </div>
      <section className="mt-6 rounded-[26px] border border-white/[0.07] bg-white/[0.025] p-5 lg:col-span-2">
        <SkeletonBlock className="h-2.5 w-20 rounded-full" />
        <SkeletonBlock className="mt-3 h-10 w-40 rounded-lg" />
        <SkeletonBlock className="mt-5 h-2 w-full rounded-full" />
        <div className="mt-3 flex justify-between">
          <SkeletonBlock className="h-2.5 w-16 rounded-full" />
          <SkeletonBlock className="h-2.5 w-24 rounded-full" />
        </div>
      </section>
      <div className="mt-7 space-y-5">
        {[0, 1, 2].map((item) => (
          <section key={item}>
            <SkeletonBlock className="mb-3 ml-1 h-3 w-24 rounded-full" />
            <div className="overflow-hidden rounded-[24px] border border-white/[0.06] bg-white/[0.018]">
              <SkeletonRows count={item === 0 ? 2 : 3} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function LegalSkeleton() {
  return (
    <article className="mx-auto min-h-full w-full max-w-2xl px-4 pb-8 pt-5 sm:px-6 sm:pt-8">
      <div className="flex items-center gap-3">
        <SkeletonBlock className="h-9 w-9 rounded-full" />
        <SkeletonBlock className="h-8 w-44 rounded-xl" />
      </div>
      <SkeletonBlock className="ml-1 mt-3 h-2.5 w-32 rounded-full" />
      <div className="mt-7 space-y-3">
        {[0, 1, 2].map((group) => (
          <section key={group} className="space-y-3 pb-3">
            <SkeletonBlock className="h-5 w-36 rounded-lg" />
            <SkeletonBlock className="h-3 w-full rounded-full" />
            <SkeletonBlock className="h-3 w-full rounded-full" />
            <SkeletonBlock className="h-3 w-4/5 rounded-full" />
          </section>
        ))}
      </div>
    </article>
  );
}

const pageSkeletons: Record<PageSkeletonVariant, () => JSX.Element> = {
  home: HomeSkeleton,
  focus: FocusSkeleton,
  shared: SharedSkeleton,
  planner: PlannerSkeleton,
  insights: InsightsSkeleton,
  leaderboard: LeaderboardSkeleton,
  blocking: BlockingSkeleton,
  profile: ProfileSkeleton,
  legal: LegalSkeleton
};

export function PageSkeleton({ variant }: { variant: PageSkeletonVariant }) {
  const Skeleton = pageSkeletons[variant];
  const isLegal = variant === 'legal';
  const pageLayout: Record<PageSkeletonVariant, string> = {
    home: 'mx-auto w-full max-w-7xl lg:grid lg:grid-cols-2 lg:gap-6',
    focus: 'mx-auto w-full max-w-4xl',
    shared: 'mx-auto w-full max-w-6xl',
    planner: 'mx-auto w-full max-w-7xl',
    insights: 'mx-auto w-full max-w-7xl lg:grid lg:grid-cols-2 lg:gap-6',
    leaderboard: 'mx-auto w-full max-w-3xl',
    blocking: 'mx-auto w-full max-w-4xl',
    profile: 'mx-auto w-full max-w-7xl lg:grid lg:grid-cols-2 lg:gap-x-6 lg:gap-y-7',
    legal: ''
  };
  return (
    <div
      role="status"
      aria-label="Loading page"
      className={isLegal
        ? 'h-full w-full overflow-y-auto'
        : 'px-5 pb-8 pt-7 lg:px-8 lg:pt-9'}
    >
      {isLegal ? (
        <Skeleton />
      ) : (
        <div className={pageLayout[variant]}>
          <Skeleton />
        </div>
      )}
    </div>
  );
}

export function PageSkeletonForPath({ path }: { path: string }) {
  const route = path.replace(/^\/app\/?/, '').split('/')[0];
  const variants: Record<string, PageSkeletonVariant> = {
    home: 'home',
    focus: 'focus',
    shared: 'shared',
    insights: 'insights',
    leaderboard: 'leaderboard',
    planner: 'planner',
    blocking: 'blocking',
    profile: 'profile'
  };
  return (
    <div className="min-h-[100dvh] bg-ink-950">
      <PageSkeleton variant={variants[route] ?? 'home'} />
    </div>
  );
}

export function AuthPageSkeleton() {
  return (
    <div role="status" aria-label="Loading sign in" className="flex min-h-[100dvh] w-full items-center justify-center bg-ink-950 px-5 py-10">
      <div className="w-full max-w-md">
        <SkeletonBlock className="mx-auto h-11 w-32 rounded-full" />
        <SkeletonBlock className="mx-auto mt-8 h-8 w-48 rounded-xl" />
        <SkeletonBlock className="mx-auto mt-3 h-3 w-64 max-w-full rounded-full" />
        <div className="mt-8 space-y-5 rounded-[28px] border border-white/[0.07] bg-white/[0.02] p-5 sm:p-7">
          <div className="space-y-2">
            <SkeletonBlock className="h-3 w-16 rounded-full" />
            <SkeletonBlock className="h-12 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <SkeletonBlock className="h-3 w-20 rounded-full" />
            <SkeletonBlock className="h-12 w-full rounded-xl" />
          </div>
          <SkeletonBlock className="h-12 w-full rounded-full" />
          <SkeletonBlock className="mx-auto h-3 w-40 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function OnboardingPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading onboarding"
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
