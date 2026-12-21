import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SITE_CONTENT } from '../data/memories';
import MemoryGallery from '../components/MemoryGallery';

export default function UniverseSection({ onSelectMemory, motionPaused = false }) {
  const preludeRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: preludeRef,
    offset: ['start end', 'end start'],
  });

  const preludeOpacity = useTransform(scrollYProgress, [0.08, 0.35, 0.78, 0.96], [0, 1, 1, 0.25]);
  const preludeY = useTransform(scrollYProgress, [0.08, 0.35], [36, 0]);
  const preludeBlur = useTransform(scrollYProgress, [0.08, 0.3], ['blur(6px)', 'blur(0px)']);

  return (
    <section
      id="universe"
      aria-labelledby="universe-heading"
      className="relative z-10 pt-20 pb-24 sm:pt-32 sm:pb-36"
    >
      {/* Atmospheric scroll prelude letting the 3D camera swoop into the inner planetary plane */}
      <div
        ref={preludeRef}
        className="mx-auto flex min-h-[68dvh] max-w-4xl flex-col items-center justify-center px-5 text-center sm:px-8"
      >
        <motion.div
          style={
            motionPaused
              ? { opacity: 1, y: 0, filter: 'none' }
              : { opacity: preludeOpacity, y: preludeY, filter: preludeBlur }
          }
          className="rounded-sm bg-[#05070E]/84 px-6 py-10 sm:px-12 sm:py-14"
        >
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#C8C2E8]">
            {SITE_CONTENT.universe.preludeLabel}
          </p>
          <h2
            id="universe-heading"
            className="mt-4 font-display font-light text-[#F4F2EE]"
            style={{ fontSize: 'clamp(1.9rem, 4.4vw, 3.35rem)', lineHeight: 1.15 }}
          >
            {SITE_CONTENT.universe.preludeHeading}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#B5B9CC] sm:text-base">
            {SITE_CONTENT.universe.preludeBody}
          </p>
        </motion.div>
      </div>

      <MemoryGallery onSelectMemory={onSelectMemory} motionPaused={motionPaused} />
    </section>
  );
}
