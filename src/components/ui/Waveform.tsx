import { useEffect, useRef } from 'react';

/**
 * The site's signature: a live sound wave, drawn in the logo's gold. It breathes on its own and
 * swells under the pointer. Drawn only while on screen; still for visitors who prefer less motion.
 */
export default function Waveform({ className = '', color = '#C8922A', soft = '#E7DAC2' }: { className?: string; color?: string; soft?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let visible = false;
    let pointer = -1;
    let swell = 0;

    const draw = (ms: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const t = still ? 4 : ms / 1000;
      swell += ((pointer >= 0 ? 1 : 0) - swell) * 0.08;
      const step = 7;
      for (let x = step / 2; x < w; x += step) {
        const p = x / w;
        // Speech-like: slow phrases multiplied by quick syllables.
        const phrase = 0.35 + 0.65 * Math.abs(Math.sin(p * 9 + t * 0.55) * Math.sin(p * 3.1 - t * 0.21));
        const syllable = 0.35 + 0.65 * Math.abs(Math.sin(p * 71 + t * 2.1) * Math.cos(p * 43 - t * 1.3));
        const near = pointer >= 0 ? Math.exp(-(((x - pointer) / 90) ** 2)) * swell : 0;
        const amp = Math.min(1, phrase * syllable * 0.8 + near * 0.7);
        const bar = Math.max(2, amp * h * 0.94);
        ctx.fillStyle = amp > 0.34 ? color : soft;
        ctx.fillRect(x - 1.25, (h - bar) / 2, 2.5, bar);
      }
      if (visible && !still) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer = e.clientY > box.top - 120 && e.clientY < box.bottom + 60 ? e.clientX - box.left : -1;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, [color, soft]);

  return <canvas ref={ref} aria-hidden="true" className={`block w-full ${className}`} />;
}
