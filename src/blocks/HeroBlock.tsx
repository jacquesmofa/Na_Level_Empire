import { useEffect, useRef, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import LocalizedLink from '@/components/ui/LocalizedLink';
import Waveform from '@/components/ui/Waveform';

/** The camera's recording mark, the same in every language. */
const REC = 'REC';
const SHOT_MS = 5200;
const pad = (n: number) => String(n).padStart(2, '0');

/** Running timecode, hours:minutes:seconds:frames at 24 frames a second, written straight to the page (no re-render). */
function Timecode() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    const id = setInterval(() => {
      const f = Math.floor(((performance.now() - start) / 1000) * 24);
      if (ref.current) ref.current.textContent = `${pad(Math.floor(f / 86400))}:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
    }, 1000 / 12);
    return () => clearInterval(id);
  }, []);
  return (
    <span ref={ref} className="tabular-nums">
      00:00:00:00
    </span>
  );
}

/** The studio monitor: the photos cut from one to the next like a live camera feed. */
function Monitor({ reel }: { reel: SectionOf<'hero'>['reel'] }) {
  const [shot, setShot] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => setShot((s) => (s + 1) % reel.length), SHOT_MS);
    return () => clearTimeout(id);
  }, [shot, paused, reel.length]);

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="focus-lock focus-on relative overflow-hidden rounded-[22px] bg-bark shadow-[0_40px_80px_-36px_rgba(90,56,22,0.75)] ring-[10px] ring-white/70">
        <div className="relative aspect-[4/5] sm:aspect-[16/11] lg:aspect-[10/11] xl:aspect-[1/1]">
          {reel.map((image, i) => (
            <div key={image.url} aria-hidden={i !== shot} className="absolute inset-0 transition-opacity duration-[900ms]" style={{ opacity: i === shot ? 1 : 0 }}>
              <CmsImage
                image={image}
                width={900}
                height={900}
                sizes="(min-width: 1024px) 46vw, 100vw"
                widths={[640, 960, 1400]}
                priority={i === 0}
                className="h-full w-full object-cover"
                style={i === shot ? { animation: `kenburns ${SHOT_MS + 1500}ms linear both` } : undefined}
              />
            </div>
          ))}
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-ink/45 via-transparent to-ink/50" />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-10 top-10 z-[4] flex items-center justify-between text-[12px] font-semibold tracking-[0.12em] text-cream font-heading"
        >
          <span className="flex items-center gap-2">
            <i className="rec-dot" /> {REC}
          </span>
          <Timecode />
        </div>
        {/* The shot list: progress bars, one per photo */}
        <div className="absolute inset-x-10 bottom-10 z-[4] flex gap-2">
          {reel.map((image, i) => (
            <button
              key={image.url}
              type="button"
              onClick={() => setShot(i)}
              aria-label={`${i + 1} / ${reel.length}`}
              aria-pressed={i === shot}
              className="group/b h-6 flex-1 cursor-pointer"
            >
              <span className="block h-[3px] overflow-hidden rounded-full bg-cream/35">
                <span className="block h-full origin-left bg-gold-light transition-transform duration-500" style={{ transform: `scaleX(${i <= shot ? 1 : 0})` }} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HeroBlock({ block }: { block: SectionOf<'hero'> }) {
  return (
    <section className="relative isolate overflow-hidden pt-8 md:pt-12">
      <div aria-hidden="true" className="leak absolute inset-0 -z-10" />
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
        <div style={{ animation: 'fadeUp 0.8s ease both' }}>
          <p className="mb-6 text-[13px] font-bold uppercase tracking-[0.2em] text-gold-ink font-heading">{block.eyebrow}</p>
          <h1 className="h-xl">
            {block.headlineLines.map((line) => (
              <span key={line} className="block">
                {line}{' '}
              </span>
            ))}
            <em className="metal-text block not-italic">{block.headlineAccent}</em>
          </h1>
          <p className="mt-7 max-w-[34rem] text-[1.12rem] leading-[1.7] text-ink/75">{block.intro}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            {block.buttons.map((b, i) => (
              <LocalizedLink key={b.link + i} to={b.link} className={i === 0 ? 'btn-gold' : 'btn-line'}>
                {b.label}
              </LocalizedLink>
            ))}
          </div>
        </div>
        <div style={{ animation: 'fadeUp 0.9s 0.12s ease both' }}>
          <Monitor reel={block.reel} />
        </div>
      </div>
      <Waveform className="mt-10 h-24 md:h-32" />
      {block.stats.length > 0 && (
        <div className="border-y border-linen bg-white/60">
          <dl className="wrap grid grid-cols-2 lg:grid-cols-4">
            {block.stats.map((s, i) => (
              <div
                key={s.label}
                className={`flex flex-col-reverse justify-end gap-1 py-8 pr-4 ${i % 2 ? 'border-l border-linen pl-6' : ''} lg:border-l lg:pl-8 lg:first:border-l-0 lg:first:pl-0 lg:border-linen`}
              >
                <dt className="text-[0.95rem] text-ink/70">{s.label}</dt>
                <dd className="m-0 font-display text-[3.6rem] leading-none text-ink">
                  {s.value}
                  {s.suffix && <span className="text-gold">{s.suffix}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
