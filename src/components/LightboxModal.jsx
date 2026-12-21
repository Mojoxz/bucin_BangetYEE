import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MEMORIES } from '../data/memories';

export default function LightboxModal({ memory, onClose, onNavigate }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (memory && !dialog.open) {
      dialog.showModal();
    } else if (!memory && dialog.open) {
      dialog.close();
    }
  }, [memory]);

  useEffect(() => {
    if (!memory) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = (memory.id - 2 + MEMORIES.length) % MEMORIES.length;
        onNavigate(MEMORIES[prevIdx]);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = memory.id % MEMORIES.length;
        onNavigate(MEMORIES[nextIdx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Pre-warm adjacent WebP frames for instant keyboard/arrow stepping.
    const prevMemory = MEMORIES[(memory.id - 2 + MEMORIES.length) % MEMORIES.length];
    const nextMemory = MEMORIES[memory.id % MEMORIES.length];
    [prevMemory, nextMemory].forEach((item) => {
      if (item?.image) {
        const img = new window.Image();
        img.decoding = 'async';
        img.src = item.image;
      }
    });

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [memory, onNavigate]);

  const handleStep = (delta) => {
    if (!memory) return;
    const idx = (memory.id - 1 + delta + MEMORIES.length) % MEMORIES.length;
    onNavigate(MEMORIES[idx]);
  };

  const totalCount = String(MEMORIES.length).padStart(2, '0');

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label={memory ? `Memory ${memory.number}: ${memory.caption}` : 'Memory viewer'}
      className="memory-lightbox m-auto max-h-[94dvh] w-[min(94vw,1040px)] flex-col items-center justify-center border-0 bg-transparent p-2 text-[#FDF5F8] sm:p-4"
    >
      {memory && (
        <div className="relative flex w-full flex-col items-center gap-4">
          <div className="flex w-full items-center justify-between gap-4">
            <span className="font-display text-lg italic text-[#F9C6DA] sm:text-xl">
              {memory.number} / {totalCount} · {memory.orbitLabel}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo viewer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#A36B88] bg-[#240F1F] text-[#FDF5F8] transition-colors hover:border-[#F9C6DA] hover:text-[#F9C6DA] active:scale-95"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex max-h-[70dvh] w-full items-center justify-center overflow-hidden rounded-sm border border-[#A36B88]/50 bg-[#170914]">
            <img
              src={memory.image}
              alt={memory.alt}
              width={memory.width}
              height={memory.height}
              decoding="async"
              fetchPriority="high"
              className="max-h-[70dvh] w-auto max-w-full object-contain"
            />
          </div>

          {/* Glassmorphism surface #2 (R-10 dose cap) */}
          <div className="glass-accent flex w-full flex-col items-center justify-between gap-4 rounded-sm border border-[#A36B88]/55 px-4 py-3.5 sm:flex-row sm:px-6">
            <p className="text-center font-display text-xl leading-snug text-[#FDF5F8] sm:text-left sm:text-2xl">
              {memory.caption}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous memory"
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#A36B88] bg-[#240F1F] text-[#FDF5F8] transition-colors hover:border-[#F9C6DA] hover:text-[#F9C6DA] active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next memory"
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#A36B88] bg-[#240F1F] text-[#FDF5F8] transition-colors hover:border-[#F9C6DA] hover:text-[#F9C6DA] active:scale-95"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
