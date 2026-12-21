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
          className="rounded-sm bg-[#170914]/84 px-6 py-10 sm:px-12 sm:py-14"
        >
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#F4A9C8]">
            {SITE_CONTENT.universe.preludeLabel}
          </p>
          <h2
            id="universe-heading"
            className="mt-4 font-display font-light text-[#FDF5F8]"
            style={{ fontSize: 'clamp(1.9rem, 4.4vw, 3.35rem)', lineHeight: 1.15 }}
          >
            {SITE_CONTENT.universe.preludeHeading}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#E6C9D8] sm:text-base">
            {SITE_CONTENT.universe.preludeBody}
          </p>
        </motion.div>
      </div>

      <MemoryGallery onSelectMemory={onSelectMemory} motionPaused={motionPaused} />
    </section>
  );
}
