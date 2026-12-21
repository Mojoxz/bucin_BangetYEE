import React from 'react';
import { motion } from 'framer-motion';
import { SITE_CONTENT } from '../data/memories';

export default function HeroSection({ motionPaused = false }) {
  const { hero } = SITE_CONTENT;

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100dvh] flex-col items-center justify-center px-5 pt-24 pb-16 text-center sm:px-8"
    >
      {/* Radial deep-rose scrim preserves WCAG AA text contrast even over the bright Sun core. */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_54%,rgba(23,9,20,0.84)_0%,rgba(23,9,20,0.58)_34%,rgba(23,9,20,0.12)_70%,rgba(23,9,20,0)_100%)]"
        aria-hidden="true"
      />

      <motion.div
        initial={motionPaused ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto mt-16 max-w-4xl sm:mt-20"
      >
        <h1
          id="hero-heading"
          className="font-display font-light tracking-[-0.015em] text-[#FDF5F8]"
          style={{ fontSize: 'clamp(2.35rem, 6.2vw, 4.85rem)', lineHeight: 1.08 }}
        >
          <span className="block">{hero.headlineLine1}</span>
          <span className="mt-1 block italic text-[#FDF5F8]">{hero.headlineLine2}</span>
        </h1>

        <motion.p
          initial={motionPaused ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#E6C9D8] sm:text-lg"
        >
          {hero.subheading}
        </motion.p>

        <motion.div
          initial={motionPaused ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex justify-center"
        >
          <a
            href="#universe"
            className="inline-flex min-h-[48px] items-center justify-center rounded-sm border border-[#F9C6DA] bg-[#240F1F]/88 px-8 py-3.5 text-sm font-medium tracking-[0.06em] text-[#FDF5F8] transition-colors duration-300 hover:bg-[#F9C6DA] hover:text-[#170914] active:scale-[0.98]"
          >
            {hero.ctaLabel}
          </a>
        </motion.div>
      </motion.div>

      <div className="absolute bottom-5 left-5 z-10 sm:bottom-7 sm:left-1/2 sm:-translate-x-1/2">
        <a
          href="#universe"
          aria-label="Scroll to begin the orbital journey"
          className="inline-flex min-h-[44px] flex-col items-center justify-center gap-2 px-4 text-xs tracking-[0.14em] uppercase text-[#E6C9D8] transition-colors hover:text-[#FDF5F8]"
        >
          <span>Scroll</span>
          <span className="block h-7 w-px bg-gradient-to-b from-[#F4A9C8] to-transparent" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
