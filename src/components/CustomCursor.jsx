import React, { useEffect, useRef, useState } from 'react';

export default function CustomCursor({ disabled = false }) {
  const starRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (disabled || typeof window === 'undefined') {
      setEnabled(false);
      return undefined;
    }

    const pointerFine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!pointerFine || reduced) {
      setEnabled(false);
      return undefined;
    }

    setEnabled(true);

    const target = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let isHoveringControl = false;
    let visible = false;
    let idleTimer = 0;
    let frameId = 0;

    const applyOpacity = () => {
      if (starRef.current) {
        starRef.current.style.opacity = visible ? '0.9' : '0';
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? (isHoveringControl ? '0.68' : '0.35') : '0';
      }
    };

    const tick = () => {
      frameId = 0;
      const dx = target.x - ring.x;
      const dy = target.y - ring.y;
      ring.x += dx * 0.2;
      ring.y += dy * 0.2;

      if (starRef.current) {
        starRef.current.style.opacity = visible ? '0.9' : '0';
        starRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%) scale(${isHoveringControl ? 1.2 : 1})`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? (isHoveringControl ? '0.68' : '0.35') : '0';
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%) scale(${isHoveringControl ? 1.35 : 1})`;
      }

      // Stop the loop once the cursor is settled or hidden during scroll.
      if (visible && (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25)) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleIdleFade = () => {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        visible = false;
        applyOpacity();
      }, 1400);
    };

    const onMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible) {
        ring.x = target.x;
        ring.y = target.y;
      }
      visible = true;
      const el = e.target;
      isHoveringControl = Boolean(
        el && el.closest && el.closest('a[href], button, [role="button"]')
      );
      scheduleIdleFade();
      ensureLoop();
    };

    const onHide = () => {
      if (!visible) return;
      visible = false;
      applyOpacity();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onHide, { passive: true });
    document.addEventListener('mouseleave', onHide);

    return () => {
      window.clearTimeout(idleTimer);
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onHide);
      document.removeEventListener('mouseleave', onHide);
    };
  }, [disabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-5 w-5 rounded-full border border-[#F4A9C8]/60 opacity-0 transition-opacity duration-300"
      />
      <svg
        ref={starRef}
        width="10"
        height="10"
        viewBox="0 0 14 14"
        fill="none"
        className="fixed top-0 left-0 opacity-0 transition-opacity duration-300"
      >
        <path
          d="M7 0.5L8.2 5.8L13.5 7L8.2 8.2L7 13.5L5.8 8.2L0.5 7L5.8 5.8L7 0.5Z"
          fill="#F9C6DA"
        />
      </svg>
    </div>
  );
}
