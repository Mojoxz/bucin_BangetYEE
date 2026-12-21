import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE_CONTENT } from '../data/memories';

export default function LoadingScreen({ visible, onDismiss, motionPaused = false }) {
  useEffect(() => {
    if (!visible) return undefined;
    // Guarantee the preloader dismisses even on slow or headless devices.
    const fallbackTimer = window.setTimeout(onDismiss, 1650);
    return () => window.clearTimeout(fallbackTimer);
  }, [visible, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Forming the solar system"
          initial={{ opacity: 1 }}
          exit={motionPaused ? { opacity: 0 } : { opacity: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070E] px-6 text-center"
        >
          <div className="relative flex h-40 w-40 items-center justify-center" aria-hidden="true">
            <motion.span
              initial={motionPaused ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute h-40 w-40 rounded-full border border-[#6B7394]/45"
            />
            <motion.span
              initial={motionPaused ? false : { scale: 0.3, opacity: 0, rotate: -40 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="absolute h-28 w-28 rounded-full border border-[#C8C2E8]/60"
            >
              <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#C8C2E8]" />
            </motion.span>
            <motion.span
              initial={motionPaused ? false : { scale: 0.2, opacity: 0, rotate: 35 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute h-16 w-16 rounded-full border border-[#E8B4C4]/70"
            >
              <span className="absolute top-1/2 -right-1 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#E8B4C4]" />
            </motion.span>
            <motion.span
              initial={motionPaused ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="h-4 w-4 rounded-full bg-[#F6D298]"
            />
          </div>

          <p className="mt-8 font-display text-2xl font-light italic text-[#F4F2EE]">
            {SITE_CONTENT.title}
          </p>
          <p className="mt-2 text-xs tracking-[0.14em] uppercase text-[#B5B9CC]">
            Aligning orbits
          </p>

          <button
            type="button"
            onClick={onDismiss}
            className="mt-8 min-h-[44px] rounded-sm border border-[#6B7394] px-5 py-2 text-xs font-medium tracking-[0.1em] uppercase text-[#F4F2EE] transition-colors hover:border-[#E8B4C4] hover:text-[#E8B4C4]"
          >
            Enter now
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
