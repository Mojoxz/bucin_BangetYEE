import React, { useEffect, useRef } from 'react';

function buildHeartTargets(count) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    pts.push({ tx: x / 18, ty: (y - 1.5) / 18 });
  }
  return pts;
}

export default function HeartConstellation({ isActive, motionPaused = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const starCount = 72;
    const targets = buildHeartTargets(starCount);

    let seed = 7919;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const stars = targets.map((target, idx) => ({
      sx: (rand() - 0.5) * 2.1,
      sy: (rand() - 0.5) * 1.9,
      tx: target.tx,
      ty: target.ty,
      x: (rand() - 0.5) * 2.1,
      y: (rand() - 0.5) * 1.9,
      r: idx % 5 === 0 ? 1.85 : 1.05 + rand() * 0.65,
      phase: rand() * Math.PI * 2,
      warm: idx % 3 === 0,
    }));

    const sizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);

    let frameId = 0;
    let progress = motionPaused ? 1 : 0;

    const render = (time) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.4;

      ctx.clearRect(0, 0, w, h);

      if (motionPaused) {
        progress = 1;
      } else {
        const goal = isActive ? 1 : 0.08;
        progress += (goal - progress) * 0.025;
      }

      const ease = 1 - Math.pow(1 - progress, 3);

      // Subtle constellation hairlines appear once the stars align.
      if (ease > 0.35) {
        ctx.beginPath();
        stars.forEach((s, i) => {
          const px = cx + (s.sx + (s.tx - s.sx) * ease) * scale;
          const py = cy + (s.sy + (s.ty - s.sy) * ease) * scale;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.strokeStyle = `rgba(249, 198, 218, ${0.3 * Math.min(1, (ease - 0.35) / 0.65)})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Soft focal radial aura behind the constellation heart (Glow accent #2 of R-13).
      if (ease > 0.45) {
        const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 1.15);
        aura.addColorStop(0, `rgba(249, 198, 218, ${0.14 * ease})`);
        aura.addColorStop(0.55, `rgba(244, 169, 200, ${0.06 * ease})`);
        aura.addColorStop(1, 'rgba(23, 9, 20, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);
      }

      stars.forEach((s) => {
        const px = cx + (s.sx + (s.tx - s.sx) * ease) * scale;
        const py = cy + (s.sy + (s.ty - s.sy) * ease) * scale;
        const twinkle = motionPaused ? 0.88 : 0.62 + 0.38 * Math.sin(time * 0.002 + s.phase);

        ctx.fillStyle = s.warm
          ? `rgba(249, 198, 218, ${twinkle})`
          : `rgba(253, 245, 248, ${twinkle * 0.94})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!motionPaused) {
        frameId = window.requestAnimationFrame(render);
      }
    };

    if (motionPaused) {
      render(0);
    } else {
      frameId = window.requestAnimationFrame(render);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', sizeCanvas);
    };
  }, [isActive, motionPaused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="mx-auto block h-56 w-64 sm:h-64 sm:w-72"
    />
  );
}
