import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

const WAYPOINTS = [
  { id: 'hero', label: 'Sun' },
  { id: 'universe', label: 'Orbit' },
  { id: 'moments', label: '12 Moments' },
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
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-[#111933]"
      >
        <motion.div
          style={{
            scaleX: motionPaused ? scrollYProgress : smoothScale,
            transformOrigin: '0% 50%',
          }}
          className="h-full w-full bg-[#E8B4C4]"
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
                isCurrent ? 'font-semibold text-[#F4F2EE]' : 'text-[#B5B9CC] hover:text-[#F4F2EE]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`block transition-all duration-300 ${
                  isCurrent
                    ? 'h-[2px] w-6 bg-[#E8B4C4]'
                    : 'h-px w-3 bg-[#6B7394] group-hover:w-5 group-hover:bg-[#C8C2E8]'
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
