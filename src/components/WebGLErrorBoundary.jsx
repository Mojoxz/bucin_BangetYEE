import React from 'react';

export function isWebGLAvailable() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function SpaceFallback({ scrollProgressRef }) {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let frameId = 0;
    const stars = Array.from({ length: 180 }, (_, idx) => {
      const seed = (idx * 9301 + 49297) % 233280;
      const seed2 = (idx * 49297 + 9301) % 233280;
      return {
        x: seed / 233280,
        y: seed2 / 233280,
        r: 0.6 + ((idx * 17) % 14) / 10,
        phase: idx * 0.7,
      };
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (time) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const progress = scrollProgressRef?.current ?? 0;

      ctx.fillStyle = '#170914';
      ctx.fillRect(0, 0, w, h);

      // Subtle rose-gold solar corona shifted gently by scroll depth.
      const sunX = w * (0.52 - progress * 0.14);
      const sunY = h * (0.46 + progress * 0.08);
      const sunRadius = Math.min(w, h) * (0.14 - progress * 0.04);

      const corona = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunRadius * 2.8);
      corona.addColorStop(0, 'rgba(255, 214, 224, 0.55)');
      corona.addColorStop(0.28, 'rgba(244, 169, 200, 0.24)');
      corona.addColorStop(0.62, 'rgba(112, 40, 84, 0.16)');
      corona.addColorStop(1, 'rgba(23, 9, 20, 0)');
      ctx.fillStyle = corona;
      ctx.fillRect(0, 0, w, h);

      // Orbital guide ellipses for the 2D observatory fallback.
      ctx.strokeStyle = 'rgba(244, 169, 200, 0.18)';
      ctx.lineWidth = 1;
      [0.24, 0.36, 0.5, 0.66].forEach((ratio) => {
        ctx.beginPath();
        ctx.ellipse(sunX, sunY, Math.min(w, h) * ratio, Math.min(w, h) * ratio * 0.42, -0.18, 0, Math.PI * 2);
        ctx.stroke();
      });

      stars.forEach((s) => {
        const twinkle = 0.45 + 0.55 * Math.sin(time * 0.0014 + s.phase);
        ctx.fillStyle = `rgba(253, 245, 248, ${twinkle * 0.78})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [scrollProgressRef]);

  return (
    <div className="fixed inset-0 z-0 bg-[#170914]" aria-hidden="true">
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}

export default class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <SpaceFallback scrollProgressRef={this.props.scrollProgressRef} />;
    }
    return this.props.children;
  }
}
