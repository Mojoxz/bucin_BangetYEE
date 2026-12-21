import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { MEMORIES } from '../data/memories';

function MemoryImageFrame({
  memory,
  onOpen,
  className = '',
  imgClassName = '',
  aspectStyle,
  sizes = '(max-width: 768px) 92vw, 720px',
}) {
  const imgRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  const suffix = attempt === 0 ? '' : `?retry=${attempt}`;
  const fullSrc = `${memory.image}${suffix}`;
  const smSrc = memory.imageSm ? `${memory.imageSm}${suffix}` : null;
  const srcSet = smSrc
    ? `${smSrc} ${memory.smWidth}w, ${fullSrc} ${memory.width}w`
    : undefined;

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setStatus('loaded');
    }
  }, [fullSrc]);

  return (
    <div
      className={`relative overflow-hidden bg-[#240F1F] ${className}`}
      style={{ ...aspectStyle, contain: 'layout paint' }}
    >
      {status === 'loading' && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[#240F1F] px-4 text-center"
          aria-live="polite"
        >
          <span className="text-xs tracking-[0.14em] uppercase text-[#E6C9D8]">
            Loading memory {memory.number}
          </span>
        </div>
      )}

      {status === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 border border-[#A36B88] bg-[#240F1F] p-6 text-center">
          <p className="font-display text-lg text-[#FDF5F8]">
            Photo slot {memory.number} is unavailable
          </p>
          <p className="max-w-xs text-xs leading-relaxed text-[#E6C9D8]">
            Place your image at <code className="text-[#F4A9C8]">public{memory.image}</code> to display this memory.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus('loading');
              setAttempt((n) => n + 1);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#A36B88] px-4 py-2 text-xs font-medium text-[#FDF5F8] transition-colors hover:border-[#F9C6DA] hover:text-[#F9C6DA] active:scale-[0.98]"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry loading
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onOpen(memory)}
          aria-label={`Open memory ${memory.number}: ${memory.caption}`}
          className="group relative block h-full w-full text-left"
        >
          <img
            ref={imgRef}
            src={fullSrc}
            srcSet={srcSet}
            sizes={srcSet ? sizes : undefined}
            alt={memory.alt}
            width={memory.width}
            height={memory.height}
            loading="lazy"
            decoding="async"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className={`h-full w-full object-cover transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.03] group-active:scale-[1.01] ${
              status === 'loaded' ? 'opacity-100' : 'opacity-0'
            } ${imgClassName}`}
          />
          <span className="pointer-events-none absolute inset-0 border border-[#FDF5F8]/12 transition-colors duration-500 group-hover:border-[#F9C6DA]/55" />
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-sm bg-[#170914]/88 px-2.5 py-1 text-[11px] font-medium tracking-[0.08em] text-[#FDF5F8] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            View frame
          </span>
        </button>
      )}
    </div>
  );
}

const STATIC_STYLE = { opacity: 1, y: 0, scale: 1, rotate: 0, rotateY: 0 };

function OrbitalRevealCard({ memory, onOpen, motionPaused, aspectRatio, totalCount }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0.02, 0.24, 0.84, 0.99], [0, 1, 1, 0.48]);
  const scale = useTransform(scrollYProgress, [0.02, 0.28], [0.94, 1]);
  const irisClip = useTransform(
    scrollYProgress,
    [0.04, 0.34],
    ['circle(18% at 50% 50%)', 'circle(96% at 50% 50%)']
  );

  return (
    <article ref={containerRef} className="relative mx-auto max-w-5xl px-5 sm:px-8">
      <motion.div
        style={motionPaused ? STATIC_STYLE : { opacity, scale }}
        className="space-y-6 transform-gpu"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 rounded-sm border-b border-[#A36B88]/50 bg-[#170914]/75 px-4 py-3">
          <span className="font-display text-2xl italic text-[#F9C6DA] sm:text-3xl">
            {memory.number} / {totalCount}
          </span>
          <span className="text-xs tracking-[0.14em] uppercase text-[#F4A9C8]">
            {memory.orbitLabel}
          </span>
        </div>

        <motion.div
          style={motionPaused ? undefined : { clipPath: irisClip }}
          className="photo-elevation overflow-hidden rounded-sm transform-gpu"
        >
          <MemoryImageFrame
            memory={memory}
            onOpen={onOpen}
            aspectStyle={{ aspectRatio }}
            sizes="(max-width: 768px) 92vw, 960px"
          />
        </motion.div>

        <p className="max-w-2xl rounded-sm bg-[#170914]/84 px-5 py-3.5 font-display text-2xl leading-snug font-light text-[#FDF5F8] sm:text-3xl md:text-4xl">
          {memory.caption}
        </p>
      </motion.div>
    </article>
  );
}

function PolaroidCard({ memory, onOpen, motionPaused, aspectRatio }) {
  const containerRef = useRef(null);
  const isRight = memory.layout === 'polaroid-right';
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0.02, 0.24, 0.84, 0.99], [0, 1, 1, 0.48]);
  const parallaxY = useTransform(scrollYProgress, [0, 1], [34, -34]);
  const rotate = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    isRight ? [3.4, 1.3, -1.1] : [-3.6, -1.5, 1.0]
  );
  const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-4.5, 0, 3.8]);

  return (
    <article
      ref={containerRef}
      className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-5 sm:px-8 md:grid-cols-12 md:gap-12"
    >
      <motion.div
        style={motionPaused ? STATIC_STYLE : { opacity, y: parallaxY }}
        className={`space-y-4 rounded-sm bg-[#170914]/84 p-6 transform-gpu md:col-span-5 ${
          isRight ? 'md:order-1' : 'md:order-2'
        }`}
      >
        <p className="text-xs tracking-[0.14em] uppercase text-[#F4A9C8]">
          {memory.number} / {memory.orbitLabel}
        </p>
        <p className="font-display text-2xl leading-snug font-light text-[#FDF5F8] sm:text-3xl md:text-[2.15rem]">
          {memory.caption}
        </p>
        <p className="text-sm leading-relaxed text-[#E6C9D8]">
          Select the print to view it in full frame.
        </p>
      </motion.div>

      <div
        className={`flex justify-center md:col-span-7 ${
          isRight ? 'md:order-2 md:justify-end' : 'md:order-1 md:justify-start'
        }`}
        style={{ perspective: '1100px' }}
      >
        <motion.div
          style={motionPaused ? STATIC_STYLE : { opacity, rotate, rotateY }}
          className="polaroid-frame w-full max-w-[390px] rounded-[3px] p-3.5 pb-7 transform-gpu sm:p-4 sm:pb-9"
        >
          <MemoryImageFrame
            memory={memory}
            onOpen={onOpen}
            aspectStyle={{ aspectRatio }}
            className="rounded-[2px]"
            sizes="(max-width: 640px) 88vw, 390px"
          />
          <div className="mt-4 flex items-baseline justify-between gap-4 px-1">
            <span className="font-display text-lg italic text-[#2B1224]">
              No. {memory.number}
            </span>
            <span className="text-xs tracking-[0.1em] uppercase text-[#69445D]">
              {memory.orbitLabel}
            </span>
          </div>
        </motion.div>
      </div>
    </article>
  );
}

function CinematicBleedCard({ memory, onOpen, motionPaused, aspectRatio }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0.02, 0.24, 0.84, 0.99], [0, 1, 1, 0.48]);
  const scale = useTransform(scrollYProgress, [0.02, 0.28], [0.95, 1]);
  const parallaxY = useTransform(scrollYProgress, [0, 1], [24, -24]);

  return (
    <article ref={containerRef} className="relative mx-auto w-full max-w-7xl px-4 sm:px-8">
      <motion.div
        style={motionPaused ? STATIC_STYLE : { opacity, scale, y: parallaxY }}
        className="photo-elevation relative overflow-hidden rounded-sm transform-gpu"
      >
        <MemoryImageFrame
          memory={memory}
          onOpen={onOpen}
          aspectStyle={{ aspectRatio }}
          sizes="(max-width: 768px) 94vw, 1216px"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#170914]/95 via-[#170914]/72 to-transparent px-5 pt-16 pb-6 sm:px-10 sm:pt-24 sm:pb-9">
          <span className="block text-xs tracking-[0.14em] uppercase text-[#F9C6DA]">
            {memory.number} / {memory.orbitLabel}
          </span>
          <p className="mt-2 max-w-2xl font-display text-2xl leading-snug text-[#FDF5F8] sm:text-4xl">
            {memory.caption}
          </p>
        </div>
      </motion.div>
    </article>
  );
}

function VerticalMonolithCard({ memory, onOpen, motionPaused, aspectRatio }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0.02, 0.24, 0.84, 0.99], [0, 1, 1, 0.48]);
  const parallaxY = useTransform(scrollYProgress, [0, 1], [34, -34]);

  return (
    <article ref={containerRef} className="mx-auto max-w-3xl px-5 sm:px-8">
      <motion.div
        style={motionPaused ? STATIC_STYLE : { opacity, y: parallaxY }}
        className="flex flex-col items-center text-center transform-gpu"
      >
        <span className="rounded-sm bg-[#170914]/82 px-3 py-1 text-xs tracking-[0.14em] uppercase text-[#F4A9C8]">
          {memory.number} / {memory.orbitLabel}
        </span>
        <div className="photo-elevation mt-6 w-full max-w-[380px] overflow-hidden rounded-sm border border-[#A36B88]/45">
          <MemoryImageFrame
            memory={memory}
            onOpen={onOpen}
            aspectStyle={{ aspectRatio }}
            sizes="(max-width: 640px) 88vw, 380px"
          />
        </div>
        <p className="mt-7 max-w-xl rounded-sm bg-[#170914]/84 px-6 py-4 font-display text-2xl leading-snug font-light text-[#FDF5F8] sm:text-3xl">
          {memory.caption}
        </p>
      </motion.div>
    </article>
  );
}

function DiptychCard({ memory, onOpen, motionPaused, aspectRatio }) {
  const containerRef = useRef(null);
  const isOffset = memory.layout === 'diptych-offset';
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0.02, 0.24, 0.84, 0.99], [0, 1, 1, 0.48]);
  const parallaxY = useTransform(scrollYProgress, [0, 1], isOffset ? [42, -26] : [26, -38]);
  const scale = useTransform(scrollYProgress, [0.02, 0.26], [0.96, 1]);

  return (
    <article ref={containerRef} className={isOffset ? 'md:mt-28' : ''}>
      <motion.div
        style={motionPaused ? STATIC_STYLE : { opacity, y: parallaxY, scale }}
        className="space-y-4 transform-gpu"
      >
        <div className="photo-elevation overflow-hidden rounded-sm border border-[#A36B88]/40">
          <MemoryImageFrame
            memory={memory}
            onOpen={onOpen}
            aspectStyle={{ aspectRatio }}
            sizes="(max-width: 768px) 92vw, 540px"
          />
        </div>
        <div className="flex items-baseline gap-3 rounded-sm bg-[#170914]/84 px-4 py-3">
          <span className="font-display text-xl italic text-[#F9C6DA]">
            {memory.number}
          </span>
          <p className="font-display text-xl leading-snug text-[#FDF5F8] sm:text-2xl">
            {memory.caption}
          </p>
        </div>
      </motion.div>
    </article>
  );
}

function EditorialSplitCard({ memory, onOpen, motionPaused, aspectRatio }) {
  const containerRef = useRef(null);
  const alignRight =
    memory.layout === 'floating-right' || memory.layout === 'split-horizon';
  const isWideFinal = memory.layout === 'finale-horizon';

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0.02, 0.24, 0.84, 0.99], [0, 1, 1, 0.48]);
  const parallaxY = useTransform(scrollYProgress, [0, 1], [34, -34]);
  const scale = useTransform(scrollYProgress, [0.02, 0.28], [0.95, 1]);
  const subtleRotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-4.5, 0, 3.8]);

  return (
    <article
      ref={containerRef}
      className="mx-auto max-w-6xl px-5 sm:px-8"
      style={{ perspective: '1100px' }}
    >
      <motion.div
        style={motionPaused ? STATIC_STYLE : { opacity, y: parallaxY, scale }}
        className={`transform-gpu ${
          isWideFinal
            ? 'mx-auto max-w-4xl space-y-6'
            : 'grid grid-cols-1 items-end gap-7 md:grid-cols-12 md:gap-10'
        }`}
      >
        <div
          className={
            isWideFinal
              ? ''
              : alignRight
                ? 'md:order-2 md:col-span-8'
                : 'md:order-1 md:col-span-7'
          }
        >
          <motion.div
            style={motionPaused ? undefined : { rotateY: subtleRotateY }}
            className="photo-elevation overflow-hidden rounded-sm border border-[#A36B88]/40 transform-gpu"
          >
            <MemoryImageFrame
              memory={memory}
              onOpen={onOpen}
              aspectStyle={{ aspectRatio }}
              sizes={isWideFinal ? '(max-width: 768px) 92vw, 896px' : '(max-width: 768px) 92vw, 720px'}
            />
          </motion.div>
        </div>

        <div
          className={
            isWideFinal
              ? 'flex flex-col justify-between gap-4 rounded-sm border-t border-[#A36B88]/45 bg-[#170914]/84 px-6 py-5 sm:flex-row sm:items-baseline'
              : `space-y-3 rounded-sm bg-[#170914]/84 p-6 ${
                  alignRight
                    ? 'md:order-1 md:col-span-4 md:text-right'
                    : 'md:order-2 md:col-span-5'
                }`
          }
        >
          <span className="inline-block text-xs tracking-[0.14em] uppercase text-[#F4A9C8]">
            {memory.number} / {memory.orbitLabel}
          </span>
          <p className="font-display text-2xl leading-snug font-light text-[#FDF5F8] sm:text-3xl">
            {memory.caption}
          </p>
        </div>
      </motion.div>
    </article>
  );
}

export default function MemoryCard({ memory, onOpen, motionPaused = false }) {
  const aspectRatio = `${memory.width} / ${memory.height}`;
  const totalCount = String(MEMORIES.length).padStart(2, '0');

  if (memory.layout === 'orbital-reveal') {
    return (
      <OrbitalRevealCard
        memory={memory}
        onOpen={onOpen}
        motionPaused={motionPaused}
        aspectRatio={aspectRatio}
        totalCount={totalCount}
      />
    );
  }

  if (memory.layout === 'polaroid-right' || memory.layout === 'polaroid-left') {
    return (
      <PolaroidCard
        memory={memory}
        onOpen={onOpen}
        motionPaused={motionPaused}
        aspectRatio={aspectRatio}
      />
    );
  }

  if (memory.layout === 'cinematic-bleed') {
    return (
      <CinematicBleedCard
        memory={memory}
        onOpen={onOpen}
        motionPaused={motionPaused}
        aspectRatio={aspectRatio}
      />
    );
  }

  if (memory.layout === 'vertical-monolith') {
    return (
      <VerticalMonolithCard
        memory={memory}
        onOpen={onOpen}
        motionPaused={motionPaused}
        aspectRatio={aspectRatio}
      />
    );
  }

  if (memory.layout === 'diptych-lead' || memory.layout === 'diptych-offset') {
    return (
      <DiptychCard
        memory={memory}
        onOpen={onOpen}
        motionPaused={motionPaused}
        aspectRatio={aspectRatio}
      />
    );
  }

  return (
    <EditorialSplitCard
      memory={memory}
      onOpen={onOpen}
      motionPaused={motionPaused}
      aspectRatio={aspectRatio}
    />
  );
}
