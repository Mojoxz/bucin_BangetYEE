import React from 'react';
import { motion } from 'framer-motion';
import { MEMORIES, SITE_CONTENT } from '../data/memories';
import MemoryCard from './MemoryCard';

function ChapterInterlude({ chapter, motionPaused }) {
  return (
    <motion.div
      initial={motionPaused ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-2xl rounded-sm bg-[#170914]/84 px-6 py-10 text-center sm:px-10 sm:py-14"
    >
      <div className="mx-auto mb-5 h-px w-16 bg-[#A36B88]" aria-hidden="true" />
      <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#F9C6DA]">
        {chapter.code}
      </p>
      <h3 className="mt-3 font-display text-3xl font-light text-[#FDF5F8] sm:text-4xl">
        {chapter.title}
      </h3>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#E6C9D8] sm:text-base">
        {chapter.note}
      </p>
    </motion.div>
  );
}

export default function MemoryGallery({ onSelectMemory, motionPaused = false }) {
  const [innerChapter, deepChapter, horizonChapter] = SITE_CONTENT.universe.chapters;

  return (
    <div id="moments" className="space-y-24 sm:space-y-32 md:space-y-40">
      <ChapterInterlude chapter={innerChapter} motionPaused={motionPaused} />

      <MemoryCard memory={MEMORIES[0]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      <MemoryCard memory={MEMORIES[1]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      <MemoryCard memory={MEMORIES[2]} onOpen={onSelectMemory} motionPaused={motionPaused} />

      {/* Paired staggered diptych for frames 04 and 05 */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-5 sm:px-8 md:grid-cols-2 md:gap-14">
        <MemoryCard memory={MEMORIES[3]} onOpen={onSelectMemory} motionPaused={motionPaused} />
        <MemoryCard memory={MEMORIES[4]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      </div>

      <ChapterInterlude chapter={deepChapter} motionPaused={motionPaused} />

      <MemoryCard memory={MEMORIES[5]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      <MemoryCard memory={MEMORIES[6]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      <MemoryCard memory={MEMORIES[7]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      <MemoryCard memory={MEMORIES[8]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      <MemoryCard memory={MEMORIES[9]} onOpen={onSelectMemory} motionPaused={motionPaused} />

      <ChapterInterlude chapter={horizonChapter} motionPaused={motionPaused} />

      <MemoryCard memory={MEMORIES[10]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      <MemoryCard memory={MEMORIES[11]} onOpen={onSelectMemory} motionPaused={motionPaused} />

      {/* Paired portrait diptych for frames 13 and 14 */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-5 sm:px-8 md:grid-cols-2 md:gap-14">
        <MemoryCard memory={MEMORIES[12]} onOpen={onSelectMemory} motionPaused={motionPaused} />
        <MemoryCard memory={MEMORIES[13]} onOpen={onSelectMemory} motionPaused={motionPaused} />
      </div>

      <MemoryCard memory={MEMORIES[14]} onOpen={onSelectMemory} motionPaused={motionPaused} />
    </div>
  );
}
