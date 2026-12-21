import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { MEMORIES } from '../data/memories';

const WAYPOINTS = [
  { id: 'hero', label: 'Sun' },
  { id: 'universe', label: 'Orbit' },
  { id: 'moments', label: `${MEMORIES.length} Moments` },
  { id: 'memories', label: 'Memories' },
  { id: 'finale', label: 'Finale' },
];

export default function ScrollProgress({ motionPaused = false }) {
  const { scrollYProgress } = useScroll();
  const smoothScale = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    const sections = WAYPOINTS.map((w) => document.getElementById(w.id)).filter(Boolean);
    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.05, 0.2, 0.5] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-[#31142A]"
      >
        <motion.div
          style={{
            scaleX: motionPaused ? scrollYProgress : smoothScale,
            transformOrigin: '0% 50%',
          }}
          className="h-full w-full bg-[#F9C6DA]"
        />
      </div>

      <nav
        aria-label="Orbital chapter progress"
        className="fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 flex-col gap-3 lg:flex"
      >
        {WAYPOINTS.map((point) => {
          const isCurrent = activeId === point.id;
          return (
            <a
              key={point.id}
              href={`#${point.id}`}
              aria-current={isCurrent ? 'location' : undefined}
              className={`group flex min-h-[36px] items-center gap-2.5 text-[11px] tracking-[0.12em] uppercase transition-colors ${
                isCurrent ? 'font-semibold text-[#FDF5F8]' : 'text-[#E6C9D8] hover:text-[#FDF5F8]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`block transition-all duration-300 ${
                  isCurrent
                    ? 'h-[2px] w-6 bg-[#F9C6DA]'
                    : 'h-px w-3 bg-[#A36B88] group-hover:w-5 group-hover:bg-[#F4A9C8]'
                }`}
              />
              <span>{point.label}</span>
            </a>
          );
        })}
      </nav>
    </>
  );
}
