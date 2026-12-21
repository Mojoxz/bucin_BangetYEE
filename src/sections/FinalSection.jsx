import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { MEMORIES, SITE_CONTENT } from '../data/memories';
import HeartConstellation from '../components/HeartConstellation';

export default function FinalSection({ motionPaused = false, onScrollToTop }) {
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { amount: 0.35, once: false });

  const scrollToTop = () => {
    if (onScrollToTop) {
      onScrollToTop();
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: motionPaused ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="finale"
      ref={sectionRef}
      aria-labelledby="finale-heading"
      className="relative z-10 flex min-h-[100dvh] flex-col justify-between px-5 pt-24 pb-28 sm:px-8 sm:pt-32 sm:pb-24"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(23,9,20,0.84)_0%,rgba(23,9,20,0.52)_48%,rgba(23,9,20,0.12)_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto my-auto flex max-w-3xl flex-col items-center text-center">
        <HeartConstellation isActive={inView} motionPaused={motionPaused} />

        <h2
          id="finale-heading"
          className="mt-4 font-display font-light text-[#FDF5F8]"
          style={{ fontSize: 'clamp(2.25rem, 6vw, 4.65rem)', lineHeight: 1.1 }}
        >
          <motion.span
            initial={motionPaused ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="block"
          >
            {SITE_CONTENT.finale.line1}
          </motion.span>
          <motion.span
            initial={motionPaused ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.0, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-1 block italic text-[#F9C6DA]"
          >
            {SITE_CONTENT.finale.line2}
          </motion.span>
        </h2>

        <motion.p
          initial={motionPaused ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-lg text-base leading-relaxed text-[#E6C9D8] sm:text-lg"
        >
          {SITE_CONTENT.finale.closingNote}
        </motion.p>

        <motion.div
          initial={motionPaused ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, delay: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12"
        >
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[48px] items-center gap-2.5 rounded-sm border border-[#A36B88] bg-[#240F1F] px-7 py-3 text-sm font-medium tracking-[0.06em] text-[#FDF5F8] transition-colors hover:border-[#F9C6DA] hover:text-[#F9C6DA] active:scale-[0.98]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
            <span>{SITE_CONTENT.finale.backToTopLabel}</span>
          </button>
        </motion.div>
      </div>

      <footer className="relative z-10 mx-auto mt-16 flex w-full max-w-6xl flex-col items-center justify-between gap-4 border-t border-[#A36B88]/40 pt-6 text-xs text-[#E6C9D8] sm:flex-row sm:pr-72">
        <span className="font-display text-base italic text-[#FDF5F8]">
          {SITE_CONTENT.title}
        </span>
        <nav aria-label="Footer section links" className="flex flex-wrap items-center justify-center gap-6">
          <a href="#hero" className="py-2 transition-colors hover:text-[#FDF5F8]">
            Solar System
          </a>
          <a href="#moments" className="py-2 transition-colors hover:text-[#FDF5F8]">
            {MEMORIES.length} Moments
          </a>
          <a href="#memories" className="py-2 transition-colors hover:text-[#FDF5F8]">
            Constellation
          </a>
        </nav>
      </footer>
    </section>
  );
}
