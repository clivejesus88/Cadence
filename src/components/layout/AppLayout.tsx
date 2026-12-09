import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BottomNav, DesktopNav } from './BottomNav';
import { ConfettiCelebration } from '../ui/ConfettiCelebration';
import { useGamificationCelebration } from '../../utils/useGamificationCelebration';
import { useAppTour } from '../onboarding/AppTourContext';

export function AppLayout() {
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<number | null>(null);
  const location = useLocation();
  const { isTourActive } = useAppTour();
  useGamificationCelebration();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    lastScrollRef.current = 0;
    setNavVisible(true);
  }, [location.pathname]);

  useEffect(() => {
    return () => {
      if (settleTimer.current !== null) window.clearTimeout(settleTimer.current);
    };
  }, []);

  // Hide the bar while scrolling down; the instant scrolling stops, bring it
  // back at the bottom of the viewport. Never leave the user without the bar.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const y = el.scrollTop;
      const prev = lastScrollRef.current;
      lastScrollRef.current = y;

      if (y <= 24) {
        setNavVisible(true);
      } else if (Math.abs(y - prev) > 4) {
        // Any real scrolling (either direction) hides the bar.
        setNavVisible(false);
      }

      if (settleTimer.current !== null) window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(() => setNavVisible(true), 180);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      if (settleTimer.current !== null) window.clearTimeout(settleTimer.current);
    };
  }, []);

  return (
    <div className="flex h-[100dvh] w-full justify-center overflow-hidden bg-ink-950">
      <div className="relative flex h-[100dvh] w-full max-w-md flex-col overflow-hidden bg-ink-950 md:max-w-none md:flex-row">
        <ConfettiCelebration />
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-16 -right-12 h-80 w-80 rounded-full bg-ember-500/30 blur-[100px]" />
          <div className="absolute top-1/3 -left-20 h-72 w-72 rounded-full bg-sky-500/20 blur-[100px]" />
          <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-violet-500/20 blur-[100px]" />
        </div>
        <DesktopNav />
        <div
          ref={scrollRef}
          className="scroll-contain relative min-w-0 flex-1 overflow-y-auto pb-32 no-scrollbar md:pb-10">
          <div className="mx-auto w-full max-w-7xl">
            {isTourActive ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
            ) : (
              <Outlet />
            )}
          </div>
        </div>
        <div className="md:hidden">
          <BottomNav visible={navVisible} />
        </div>
      </div>
    </div>);
}
