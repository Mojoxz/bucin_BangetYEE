import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { RotateCw } from 'lucide-react';

function MemoryImageFrame({ memory, onOpen, className = '', imgClassName = '', aspectStyle }) {
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  const src = attempt === 0 ? memory.image : `${memory.image}?retry=${attempt}`;

  return (
    <div
      className={`relative overflow-hidden bg-[#0C1120] ${className}`}
      style={aspectStyle}
    >
      {status === 'loading' && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[#0C1120] px-4 text-center"
          aria-live="polite"
        >
          <span className="text-xs tracking-[0.14em] uppercase text-[#B5B9CC]">
            Loading memory {memory.number}
          </span>
        </div>
      )}

      {status === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 border border-[#6B7394] bg-[#0C1120] p-6 text-center">
          <p className="font-display text-lg text-[#F4F2EE]">
            Photo slot {memory.number} is unavailable
          </p>
          <p className="max-w-xs text-xs leading-relaxed text-[#B5B9CC]">
            Place your image at <code className="text-[#C8C2E8]">public{memory.image}</code> to display this memory.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus('loading');
              setAttempt((n) => n + 1);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#6B7394] px-4 py-2 text-xs font-medium text-[#F4F2EE] transition-colors hover:border-[#E8B4C4] hover:text-[#E8B4C4] active:scale-[0.98]"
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
            src={src}
            alt={memory.alt}
            width={memory.width}
            height={memory.height}
            loading="lazy"
            decoding="async"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] group-active:scale-[1.01] ${
              status === 'loaded' ? 'opacity-100' : 'opacity-0'
            } ${imgClassName}`}
          />
          <span className="pointer-events-none absolute inset-0 border border-[#F4F2EE]/10 transition-colors duration-500 group-hover:border-[#E8B4C4]/45" />
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-sm bg-[#05070E]/85 px-2.5 py-1 text-[11px] font-medium tracking-[0.08em] text-[#F4F2EE] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            View frame
          </span>
        </button>
      )}
    </div>
  );
}

export default function MemoryCard({ memory, onOpen, motionPaused = false }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-linked cinematic transforms for depth, opening iris, and gentle 3D perspective.
  const opacity = useTransform(scrollYProgress, [0.02, 0.24, 0.84, 0.99], [0, 1, 1, 0.45]);
  const parallaxY = useTransform(scrollYProgress, [0, 1], [44, -44]);
  const scale = useTransform(scrollYProgress, [0.02, 0.28], [0.93, 1]);
  const blurFilter = useTransform(
    scrollYProgress,
    [0.02, 0.22],
    ['blur(6px)', 'blur(0px)']
  );
  const irisClip = useTransform(
    scrollYProgress,
    [0.04, 0.34],
    ['circle(18% at 50% 50%)', 'circle(95% at 50% 50%)']
  );
  const polaroidTiltRight = useTransform(scrollYProgress, [0, 0.5, 1], [3.5, 1.4, -1.2]);
  const polaroidTiltLeft = useTransform(scrollYProgress, [0, 0.5, 1], [-3.8, -1.6, 1.1]);
  const subtleRotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-5, 0, 4]);

  const staticMotion = motionPaused
    ? { opacity: 1, y: 0, scale: 1, filter: 'none', rotate: 0, rotateY: 0 }
    : null;

  const aspectRatio = `${memory.width} / ${memory.height}`;

  if (memory.layout === 'orbital-reveal') {
    return (
      <article ref={containerRef} className="relative mx-auto max-w-5xl px-5 sm:px-8">
        <motion.div
          style={
            staticMotion || {
              opacity,
              scale,
              filter: blurFilter,
            }
          }
          className="space-y-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#6B7394]/45 pb-3">
            <span className="font-display text-2xl italic text-[#E8B4C4] sm:text-3xl">
              {memory.number} / 12
            </span>
            <span className="text-xs tracking-[0.14em] uppercase text-[#C8C2E8]">
              {memory.orbitLabel}
            </span>
          </div>

          <motion.div
            style={motionPaused ? undefined : { clipPath: irisClip }}
            className="photo-elevation overflow-hidden rounded-sm"
          >
            <MemoryImageFrame
              memory={memory}
              onOpen={onOpen}
              aspectStyle={{ aspectRatio }}
            />
          </motion.div>

          <p className="max-w-2xl rounded-sm bg-[#05070E]/82 px-5 py-3.5 font-display text-2xl leading-snug font-light text-[#F4F2EE] sm:text-3xl md:text-4xl">
            {memory.caption}
          </p>
        </motion.div>
      </article>
    );
  }

  if (memory.layout === 'polaroid-right' || memory.layout === 'polaroid-left') {
    const isRight = memory.layout === 'polaroid-right';
    return (
      <article
        ref={containerRef}
        className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-5 sm:px-8 md:grid-cols-12 md:gap-12"
      >
        <motion.div
          style={staticMotion || { opacity, y: parallaxY }}
          className={`space-y-4 rounded-sm bg-[#05070E]/84 p-6 md:col-span-5 ${isRight ? 'md:order-1' : 'md:order-2'}`}
        >
          <p className="text-xs tracking-[0.14em] uppercase text-[#C8C2E8]">
            {memory.number} / {memory.orbitLabel}
          </p>
          <p className="font-display text-2xl leading-snug font-light text-[#F4F2EE] sm:text-3xl md:text-[2.15rem]">
            {memory.caption}
          </p>
          <p className="text-sm leading-relaxed text-[#B5B9CC]">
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
            style={
              staticMotion || {
                opacity,
                rotate: isRight ? polaroidTiltRight : polaroidTiltLeft,
                rotateY: subtleRotateY,
              }
            }
            className="polaroid-frame w-full max-w-[390px] rounded-[3px] p-3.5 pb-7 sm:p-4 sm:pb-9"
          >
            <MemoryImageFrame
              memory={memory}
              onOpen={onOpen}
              aspectStyle={{ aspectRatio }}
              className="rounded-[2px]"
            />
            <div className="mt-4 flex items-baseline justify-between gap-4 px-1">
              <span className="font-display text-lg italic text-[#1A1D29]">
                No. {memory.number}
              </span>
              <span className="text-xs tracking-[0.1em] uppercase text-[#4B4F63]">
                {memory.orbitLabel}
              </span>
            </div>
          </motion.div>
        </div>
      </article>
    );
  }

  if (memory.layout === 'cinematic-bleed') {
    return (
      <article ref={containerRef} className="relative mx-auto w-full max-w-7xl px-4 sm:px-8">
        <motion.div
          style={staticMotion || { opacity, scale, filter: blurFilter }}
          className="photo-elevation relative overflow-hidden rounded-sm"
        >
          <MemoryImageFrame
            memory={memory}
            onOpen={onOpen}
            aspectStyle={{ aspectRatio }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05070E]/95 via-[#05070E]/70 to-transparent px-5 pt-16 pb-6 sm:px-10 sm:pt-24 sm:pb-9">
            <span className="block text-xs tracking-[0.14em] uppercase text-[#E8B4C4]">
              {memory.number} / {memory.orbitLabel}
            </span>
            <p className="mt-2 max-w-2xl font-display text-2xl leading-snug text-[#F4F2EE] sm:text-4xl">
              {memory.caption}
            </p>
          </div>
        </motion.div>
      </article>
    );
  }

  if (memory.layout === 'vertical-monolith') {
    return (
      <article ref={containerRef} className="mx-auto max-w-3xl px-5 sm:px-8">
        <motion.div
          style={staticMotion || { opacity, y: parallaxY }}
          className="flex flex-col items-center text-center"
        >
          <span className="text-xs tracking-[0.14em] uppercase text-[#C8C2E8]">
            {memory.number} / {memory.orbitLabel}
          </span>
          <div className="photo-elevation mt-6 w-full max-w-[380px] overflow-hidden rounded-sm border border-[#6B7394]/40">
            <MemoryImageFrame
              memory={memory}
              onOpen={onOpen}
              aspectStyle={{ aspectRatio }}
            />
          </div>
          <p className="mt-7 max-w-xl rounded-sm bg-[#05070E]/84 px-6 py-4 font-display text-2xl leading-snug font-light text-[#F4F2EE] sm:text-3xl">
            {memory.caption}
          </p>
        </motion.div>
      </article>
    );
  }

  if (memory.layout === 'diptych-lead' || memory.layout === 'diptych-offset') {
    const isOffset = memory.layout === 'diptych-offset';
    return (
      <article ref={containerRef} className={isOffset ? 'md:mt-28' : ''}>
        <motion.div
          style={staticMotion || { opacity, y: parallaxY, filter: blurFilter }}
          className="space-y-4"
        >
          <div className="photo-elevation overflow-hidden rounded-sm border border-[#6B7394]/35">
            <MemoryImageFrame
              memory={memory}
              onOpen={onOpen}
              aspectStyle={{ aspectRatio }}
            />
          </div>
          <div className="flex items-baseline gap-3 rounded-sm bg-[#05070E]/84 px-4 py-3">
            <span className="font-display text-xl italic text-[#E8B4C4]">
              {memory.number}
            </span>
            <p className="font-display text-xl leading-snug text-[#F4F2EE] sm:text-2xl">
              {memory.caption}
            </p>
          </div>
        </motion.div>
      </article>
    );
  }

  // Asymmetric floating and split horizon editorial compositions (03, 08, 09, 10, 12).
  const alignRight =
    memory.layout === 'floating-right' || memory.layout === 'split-horizon';
  const isWideFinal = memory.layout === 'finale-horizon';

  return (
    <article
      ref={containerRef}
      className="mx-auto max-w-6xl px-5 sm:px-8"
      style={{ perspective: '1100px' }}
    >
      <motion.div
        style={
          staticMotion || {
            opacity,
            y: parallaxY,
            scale,
            filter: blurFilter,
          }
        }
        className={
          isWideFinal
            ? 'mx-auto max-w-4xl space-y-6'
            : 'grid grid-cols-1 items-end gap-7 md:grid-cols-12 md:gap-10'
        }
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
            className="photo-elevation overflow-hidden rounded-sm border border-[#6B7394]/35"
          >
            <MemoryImageFrame
              memory={memory}
              onOpen={onOpen}
              aspectStyle={{ aspectRatio }}
            />
          </motion.div>
        </div>

        <div
          className={
            isWideFinal
              ? 'flex flex-col justify-between gap-4 rounded-sm border-t border-[#6B7394]/40 bg-[#05070E]/84 px-6 py-5 sm:flex-row sm:items-baseline'
              : `space-y-3 rounded-sm bg-[#05070E]/84 p-6 ${
                  alignRight
                    ? 'md:order-1 md:col-span-4 md:text-right'
                    : 'md:order-2 md:col-span-5'
                }`
          }
        >
          <span className="inline-block text-xs tracking-[0.14em] uppercase text-[#C8C2E8]">
            {memory.number} / {memory.orbitLabel}
          </span>
          <p className="font-display text-2xl leading-snug font-light text-[#F4F2EE] sm:text-3xl">
            {memory.caption}
          </p>
        </div>
      </motion.div>
    </article>
  );
}
