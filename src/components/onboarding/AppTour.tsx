import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { consumePendingAppTour, hasCompletedAppTour, markAppTourCompleted } from '../../utils/onboarding';
import { AppTourContext } from './AppTourContext';

const tourSteps = [
  {
    path: '/app/home',
    target: '[data-tour="home-focus"]',
    title: 'Start with today',
    description: 'We’ll take this one screen at a time. Home is a quick check-in on your day, and a place to start one focus session whenever you feel ready. No rush—you can explore at your own pace.'
  },
  {
    path: '/app/planner',
    target: '[data-tour="planner-add-task"]',
    title: 'Get it out of your head',
    description: 'Add a task, choose when it’s due, and estimate a few focus blocks. A small plan is enough—you can change it anytime.'
  },
  {
    path: '/app/focus',
    target: '[data-tour="focus-duration"]',
    title: 'Focus on one thing',
    description: 'Pick a length that feels manageable and press Start Focusing. Take a break when you need one; your progress can be resumed.'
  },
  {
    path: '/app/shared',
    target: '[data-tour="shared-room-create"]',
    title: 'Focus alongside someone',
    description: "When you'd like company, choose Shared Focus from the Focus screen. Set a session length and optional task list, then share the private room link so others can join the same timer."
  },
  {
    path: '/app/insights',
    target: '[data-tour="insights-chart"]',
    title: 'Notice what’s working',
    description: 'Your sessions add up here over time. Use these patterns as helpful feedback, not another thing to be perfect at.'
  },
  {
    path: '/app/profile',
    target: '[data-tour="profile-focus-settings"]',
    title: 'Make it feel like yours',
    description: 'Set your usual session length, breaks, and reminders here. You can come back and replay this tour from Settings whenever you like.'
  }
];

interface Spotlight {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TooltipPosition {
  top: number;
  left: number;
  width: number;
}

export function AppTourProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [spotlight, setSpotlight] = useState<Spotlight | null>(null);
  const [tooltipSide, setTooltipSide] = useState<'above' | 'below'>('below');
  const [tooltipPosition, setTooltipPosition] = useState<TooltipPosition | null>(null);
  const returnPathRef = useRef('/app/home');
  const autoStartedForRef = useRef<string | null>(null);
  const tooltipRef = useRef<HTMLElement>(null);

  const beginTour = useCallback((returnPath: string) => {
    returnPathRef.current = returnPath;
    setSpotlight(null);
    setTooltipPosition(null);
    setActiveStep(0);
    navigate(tourSteps[0].path, { replace: true });
  }, [navigate]);

  const startAppTour = useCallback(() => {
    if (!user) return;
    beginTour(`${location.pathname}${location.search}`);
  }, [beginTour, location.pathname, location.search, user]);

  useEffect(() => {
    if (!user) {
      autoStartedForRef.current = null;
      return;
    }
    if (autoStartedForRef.current === user.id) return;
    autoStartedForRef.current = user.id;
    const pending = consumePendingAppTour(user.id);
    if (pending && !hasCompletedAppTour(user.id)) {
      beginTour(`${location.pathname}${location.search}`);
    }
  }, [beginTour, location.pathname, location.search, user]);

  const step = activeStep === null ? null : tourSteps[activeStep];

  useEffect(() => {
    if (!step) return;
    if (location.pathname !== step.path) {
      navigate(step.path, { replace: true });
      return;
    }

    setSpotlight(null);
    setTooltipPosition(null);
    let element: HTMLElement | null = null;

    const updateSpotlight = () => {
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const padding = 8;
      const left = Math.max(8, rect.left - padding);
      const top = Math.max(8, rect.top - padding);
      const right = Math.min(window.innerWidth - 8, rect.right + padding);
      const bottom = Math.min(window.innerHeight - 8, rect.bottom + padding);
      if (right <= left || bottom <= top) {
        setSpotlight(null);
        setTooltipPosition(null);
        return;
      }

      const width = right - left;
      const height = bottom - top;
      setSpotlight({ top, left, width, height });

      const tooltipWidth = Math.min(360, window.innerWidth - 32);
      const tooltipHeight = tooltipRef.current?.getBoundingClientRect().height ?? 220;
      const placeBelow = window.innerHeight - bottom >= tooltipHeight + 24 || top < tooltipHeight + 24;
      const tooltipTop = placeBelow
        ? Math.min(window.innerHeight - tooltipHeight - 16, bottom + 14)
        : Math.max(16, top - tooltipHeight - 14);
      const tooltipLeft = Math.min(
        window.innerWidth - tooltipWidth - 16,
        Math.max(16, left + width / 2 - tooltipWidth / 2)
      );
      setTooltipPosition({ top: tooltipTop, left: tooltipLeft, width: tooltipWidth });
      setTooltipSide(placeBelow ? 'below' : 'above');
    };

    const findTarget = () => {
      const target = document.querySelector<HTMLElement>(step.target);
      if (!target) return;

      element = target;
      window.addEventListener('resize', updateSpotlight);
      window.addEventListener('scroll', updateSpotlight, true);
      target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      window.requestAnimationFrame(updateSpotlight);
      observer.disconnect();
    };

    const observer = new MutationObserver(findTarget);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-tour']
    });
    findTarget();

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateSpotlight);
      window.removeEventListener('scroll', updateSpotlight, true);
    };
  }, [location.pathname, navigate, step]);

  const finishTour = useCallback(() => {
    if (user) markAppTourCompleted(user.id);
    setActiveStep(null);
    setSpotlight(null);
    setTooltipPosition(null);
    navigate(returnPathRef.current, { replace: true });
  }, [navigate, user]);

  const nextStep = () => {
    if (activeStep === null) return;
    if (activeStep === tourSteps.length - 1) {
      finishTour();
    } else {
      setActiveStep(activeStep + 1);
    }
  };

  const previousStep = () => {
    if (activeStep === null || activeStep === 0) return;
    setActiveStep(activeStep - 1);
  };

  useEffect(() => {
    if (activeStep !== null) {
      tooltipRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    }
  }, [activeStep]);

  useEffect(() => {
    if (activeStep === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finishTour();
      if (event.key === 'Tab' && tooltipRef.current) {
        const buttons = tooltipRef.current.querySelectorAll<HTMLButtonElement>('button');
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStep, finishTour]);

  return (
    <AppTourContext.Provider value={{ startAppTour, isTourActive: activeStep !== null }}>
      {children}
      {activeStep !== null && (
        <>
          <div aria-hidden="true" className="fixed inset-0 z-[70]" />
          {spotlight && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed z-[71] rounded-[22px] border border-ember-300/90 shadow-[0_0_0_9999px_rgba(4,6,9,0.78)] transition-[top,left,width,height] duration-300"
              style={spotlight}
            />
          )}
        </>
      )}
      <AnimatePresence mode="wait" initial={false}>
        {activeStep !== null && step && (
            <motion.section
              key={activeStep}
              ref={tooltipRef}
              data-tour-step={activeStep}
              role="dialog"
              aria-modal="true"
              aria-labelledby="app-tour-title"
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onAnimationComplete={() => {
                if (tooltipRef.current?.dataset.tourStep === String(activeStep)) {
                  tooltipRef.current.querySelector<HTMLButtonElement>('button')?.focus();
                }
              }}
              className="fixed z-[72] max-h-[min(22rem,calc(100dvh-2rem))] overflow-y-auto rounded-[26px] border border-white/10 bg-[#151a20]/95 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-6"
              style={tooltipPosition ?? {
                top: 'calc(50% - 8rem)',
                left: 'max(1rem, calc((100vw - 22.5rem) / 2))',
                width: 'min(22.5rem, calc(100vw - 2rem))'
              }}
            >
              <div
                aria-hidden="true"
                className={`absolute left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-white/10 bg-[#151a20] ${
                  tooltipSide === 'below'
                    ? '-top-1.5 border-l border-t'
                    : '-bottom-1.5 border-b border-r'
                }`}
              />
              <div className="flex items-center justify-between gap-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ember-300">
                  A quick tour
                </p>
                <p className="text-xs tabular-nums text-neutral-500">
                  {activeStep + 1} <span className="text-neutral-700">/</span> {tourSteps.length}
                </p>
              </div>
              <h2 id="app-tour-title" className="mt-2 font-display text-xl text-white">
                {step.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-neutral-300">{step.description}</p>
              <div className="mt-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={finishTour}
                  className="rounded-full px-3 py-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
                >
                  Skip for now
                </button>
                <div className="flex gap-2">
                  {activeStep > 0 && (
                    <button
                      type="button"
                      onClick={previousStep}
                      className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-semibold text-neutral-200 transition-colors hover:bg-white/[0.06]"
                    >
                      Back
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={nextStep}
                    className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-950 transition-transform active:scale-[0.98]"
                  >
                    {activeStep === tourSteps.length - 1 ? 'Finish tour' : 'Next'}
                  </button>
                </div>
              </div>
            </motion.section>
        )}
      </AnimatePresence>
    </AppTourContext.Provider>
  );
}
