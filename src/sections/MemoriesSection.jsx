import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MEMORIES, SITE_CONTENT } from '../data/memories';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All 12' },
  { id: 'inner', label: 'Orbit I' },
  { id: 'deep', label: 'Orbit II' },
  { id: 'horizon', label: 'Orbit III' },
];

// Varied desktop column spans and vertical offsets give the wall an editorial cadence
// rather than a uniform grid.
const MOSAIC_SLOTS = [
  'md:col-span-7 md:mt-0',
  'md:col-span-5 md:mt-16',
  'md:col-span-4 md:-mt-6',
  'md:col-span-4 md:mt-10',
  'md:col-span-4 md:mt-2',
  'md:col-span-8 md:mt-4',
  'md:col-span-4 md:mt-20',
  'md:col-span-5 md:-mt-4',
  'md:col-span-7 md:mt-8',
  'md:col-span-4 md:mt-4',
  'md:col-span-3 md:mt-16',
  'md:col-span-5 md:mt-6',
];

function MosaicTile({ memory, slotClass, onSelect, motionPaused }) {
  const [errored, setErrored] = useState(false);

  return (
    <motion.div
      initial={motionPaused ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className={slotClass}
    >
      <button
        type="button"
        onClick={() => onSelect(memory)}
        aria-label={`Inspect memory ${memory.number}: ${memory.caption}`}
        className="group block w-full text-left"
      >
        <div
          className="photo-elevation relative overflow-hidden rounded-sm border border-[#6B7394]/40 bg-[#0C1120]"
          style={{ aspectRatio: `${memory.width} / ${memory.height}` }}
        >
          {errored ? (
            <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-[#B5B9CC]">
              Missing public{memory.image}
            </div>
          ) : (
            <img
              src={memory.image}
              alt={memory.alt}
              width={memory.width}
              height={memory.height}
              loading="lazy"
              decoding="async"
              onError={() => setErrored(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] group-active:scale-[1.01]"
            />
          )}
          <span className="pointer-events-none absolute inset-0 border border-transparent transition-colors duration-300 group-hover:border-[#E8B4C4]/50" />
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-3">
          <span className="font-display text-base italic text-[#E8B4C4]">
            {memory.number}
          </span>
          <span className="truncate text-xs text-[#B5B9CC] transition-colors group-hover:text-[#F4F2EE]">
            {memory.caption}
          </span>
        </div>
      </button>
    </motion.div>
  );
}

export default function MemoriesSection({ onSelectMemory, motionPaused = false }) {
  const [activeChapter, setActiveChapter] = useState('all');

  const visibleMemories = useMemo(() => {
    if (activeChapter === 'all') return MEMORIES;
    return MEMORIES.filter((m) => m.chapter === activeChapter);
  }, [activeChapter]);

  return (
    <section
      id="memories"
      aria-labelledby="memories-heading"
      className="relative z-10 overflow-x-clip border-t border-[#6B7394]/30 bg-[#05070E]/74 px-5 py-24 sm:px-8 sm:py-32 md:py-40"
    >
      {/* Subtle astronomical arc motif echoing the solar system geometry */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        fill="none"
        className="pointer-events-none absolute top-0 left-1/2 -z-10 w-full max-w-[1200px] -translate-x-1/2 opacity-30"
      >
        <ellipse cx="600" cy="40" rx="540" ry="220" stroke="#6B7394" strokeWidth="0.75" />
        <ellipse cx="600" cy="40" rx="360" ry="145" stroke="#C8C2E8" strokeWidth="0.6" strokeDasharray="3 7" />
      </svg>

      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#C8C2E8]">
            Constellation Archive
          </p>
          <h2
            id="memories-heading"
            className="mt-4 font-display font-light text-[#F4F2EE]"
            style={{ fontSize: 'clamp(2.1rem, 5vw, 3.8rem)', lineHeight: 1.1 }}
          >
            {SITE_CONTENT.memoriesSection.heading}
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-[#B5B9CC] sm:text-base">
            {SITE_CONTENT.memoriesSection.body}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter memories by orbit chapter"
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
        >
          {FILTER_OPTIONS.map((option) => {
            const selected = activeChapter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveChapter(option.id)}
                className={`min-h-[44px] rounded-sm border px-5 py-2 text-xs font-medium tracking-[0.1em] uppercase transition-colors active:scale-[0.98] ${
                  selected
                    ? 'border-[#E8B4C4] bg-[#E8B4C4] text-[#05070E]'
                    : 'border-[#6B7394] bg-[#0C1120] text-[#F4F2EE] hover:border-[#C8C2E8]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {visibleMemories.length === 0 ? (
          <div className="mt-14 rounded-sm border border-[#6B7394]/50 bg-[#0C1120] p-10 text-center">
            <p className="font-display text-2xl text-[#F4F2EE]">
              No frames match this orbit filter.
            </p>
            <button
              type="button"
              onClick={() => setActiveChapter('all')}
              className="mt-4 min-h-[44px] rounded-sm border border-[#E8B4C4] px-5 py-2 text-xs font-medium tracking-[0.1em] uppercase text-[#E8B4C4] hover:bg-[#E8B4C4] hover:text-[#05070E]"
            >
              Show all 12 memories
            </button>
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 items-start gap-7 sm:grid-cols-2 md:grid-cols-12 md:gap-8">
            {visibleMemories.map((memory, idx) => (
              <MosaicTile
                key={memory.id}
                memory={memory}
                slotClass={
                  activeChapter === 'all'
                    ? MOSAIC_SLOTS[idx % MOSAIC_SLOTS.length]
                    : 'md:col-span-6'
                }
                onSelect={onSelectMemory}
                motionPaused={motionPaused}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
