import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import SectionLabel from '@/components/ui/SectionLabel';
import { localizePath, useLocale } from '@/lib/locale';

type Strip = SectionOf<'filmStrip'>['strips'][number];
/** What the buttons tell the strips: how far to travel, and whether the film is rolling. */
type Reel = { push: number; rolling: boolean };

/**
 * The clapper claps, then the film rolls: strips of real film stock sliding from left to right, first the
 * events, then the services. Visitors can drag it, stop it, or touch a picture to start planning.
 * Without JavaScript, or for visitors who prefer less motion, each strip is a row that scrolls by hand.
 */
export default function FilmStripBlock({ block }: { block: SectionOf<'filmStrip'> }) {
  const section = useRef<HTMLElement>(null);
  const reel = useRef<Reel>({ push: 0, rolling: false });
  // still: no motion · raised: clapper up, waiting to be seen · rolling
  const [stage, setStage] = useState<'still' | 'raised' | 'rolling'>('still');
  const [paused, setPaused] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm) setStage('raised');
    const loadSoon = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px 0px' });
    const clap = new IntersectionObserver(([e]) => !calm && e.isIntersecting && setStage('rolling'), { threshold: 0.35 });
    loadSoon.observe(el);
    clap.observe(el);
    return () => {
      loadSoon.disconnect();
      clap.disconnect();
    };
  }, []);

  useEffect(() => {
    reel.current.rolling = stage === 'rolling' && !paused;
  }, [stage, paused]);

  const moving = stage !== 'still';
  const control =
    'grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-ink/25 bg-transparent text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream';

  return (
    <section ref={section} className="overflow-hidden pb-4 pt-20 md:pt-28">
      <div className="wrap">
        {block.label && <SectionLabel>{block.label}</SectionLabel>}
        <h2 className="h-lg">{block.title}</h2>
        {block.text && <p className="mb-0 mt-5 max-w-[34rem] text-[1.08rem] leading-[1.7] text-ink/75">{block.text}</p>}
      </div>

      <div className="mt-10 md:mt-12">
        <div aria-hidden="true" className="relative z-10">
          <div className={`clapper-arm ${stage === 'raised' ? 'is-raised' : stage === 'rolling' ? 'is-clapping' : ''}`} />
          <div className="clapper-base" />
        </div>
        <div className={stage === 'rolling' ? 'clapper-shake' : ''}>
          {block.strips.map((s, i) => (
            <FilmStrip key={s.name} strip={s} reel={reel} moving={moving} near={near} small={i > 0} speed={i === 0 ? 46 : 28} />
          ))}
        </div>
      </div>

      {moving && (
        <div className="wrap mt-7 flex gap-3">
          <button type="button" className={control} aria-label={block.previousLabel} onClick={() => (reel.current.push -= 1)}>
            <Glyph d="M15 5l-7 7 7 7" />
          </button>
          <button type="button" className={control} aria-label={paused ? block.playLabel : block.pauseLabel} onClick={() => setPaused((p) => !p)}>
            {paused ? <Glyph d="M8 5l11 7-11 7z" fill /> : <Glyph d="M8 5v14M16 5v14" />}
          </button>
          <button type="button" className={control} aria-label={block.nextLabel} onClick={() => (reel.current.push += 1)}>
            <Glyph d="M9 5l7 7-7 7" />
          </button>
        </div>
      )}
    </section>
  );
}

function Glyph({ d, fill = false }: { d: string; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

function FilmStrip({ strip, reel, moving, near, small, speed }: { strip: Strip; reel: RefObject<Reel>; moving: boolean; near: boolean; small: boolean; speed: number }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const { pathname } = useLocation();
  const locale = useLocale();
  /** Distance still to travel (buttons, keyboard), in pixels. */
  const travel = useRef(0);
  const drag = useRef({ on: false, id: 0, x: 0, moved: 0, fling: 0 });
  const held = useRef(false);

  useEffect(() => {
    const box = frameRef.current;
    const track = trackRef.current;
    if (!moving || !box || !track) return;
    let raf = 0;
    let last = 0;
    let x = 0;
    let pace = 0;
    let handled = reel.current.push;
    let scrollY = window.scrollY;
    box.scrollLeft = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      const half = track.scrollWidth / 2;
      const r = reel.current;
      if (handled !== r.push) {
        travel.current += (r.push - handled) * (track.firstElementChild?.getBoundingClientRect().width ?? 300) * (small ? 1.5 : 1);
        handled = r.push;
      }
      // The film gathers speed after the clap, eases when pointed at, and swings with the page's own scroll.
      const target = r.rolling && !drag.current.on ? (held.current ? speed * 0.12 : speed) : 0;
      pace += (target - pace) * Math.min(1, dt * 2.6);
      const swing = r.rolling ? Math.max(-900, Math.min(900, (window.scrollY - scrollY) / Math.max(dt, 0.008))) * 0.1 : 0;
      scrollY = window.scrollY;
      const jump = travel.current * Math.min(1, dt * 7);
      travel.current -= jump;
      drag.current.fling *= Math.pow(0.05, dt);
      if (!drag.current.on) x += drag.current.fling * dt;
      x += (pace + Math.abs(swing)) * dt + jump + dragDelta();
      x = ((x % half) + half) % half;
      track.style.transform = `translate3d(${(x - half).toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(step);
    };
    let pending = 0;
    const dragDelta = () => {
      const d = pending;
      pending = 0;
      return d;
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag.current = { on: true, id: e.pointerId, x: e.clientX, moved: 0, fling: 0 };
    };
    let lastMove = 0;
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.on || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      d.x = e.clientX;
      d.moved += Math.abs(dx);
      pending += dx;
      const t = performance.now();
      d.fling = 0.7 * d.fling + (0.3 * dx) / Math.max(0.008, (t - lastMove) / 1000);
      lastMove = t;
      if (d.moved > 6 && !box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId);
    };
    const up = () => {
      if (!drag.current.on) return;
      drag.current.on = false;
      drag.current.fling = Math.max(-1600, Math.min(1600, drag.current.fling));
    };
    // The end of a drag is not a click on the picture under it.
    const click = (e: MouseEvent) => {
      if (drag.current.moved > 6) {
        e.preventDefault();
        e.stopPropagation();
      }
      drag.current.moved = 0;
    };
    // Tabbing to a picture: bring it into view with the film, not with the browser's own scroll.
    const focus = (e: FocusEvent) => {
      box.scrollLeft = 0;
      if (!(e.target as HTMLElement).matches(':focus-visible')) return;
      held.current = true;
      const a = (e.target as HTMLElement).getBoundingClientRect();
      const b = box.getBoundingClientRect();
      if (a.left < b.left + 40) travel.current = b.left + 40 - a.left;
      else if (a.right > b.right - 40) travel.current = b.right - 40 - a.right;
    };
    const blur = () => (held.current = false);
    const noScroll = () => (box.scrollLeft = 0);

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      scrollY = window.scrollY;
      if (e.isIntersecting) raf = requestAnimationFrame(step);
    });
    io.observe(box);
    box.addEventListener('pointerdown', down);
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
    box.addEventListener('click', click, true);
    box.addEventListener('focusin', focus);
    box.addEventListener('focusout', blur);
    box.addEventListener('scroll', noScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      box.removeEventListener('pointerdown', down);
      box.removeEventListener('pointermove', move);
      box.removeEventListener('pointerup', up);
      box.removeEventListener('pointercancel', up);
      box.removeEventListener('click', click, true);
      box.removeEventListener('focusin', focus);
      box.removeEventListener('focusout', blur);
      box.removeEventListener('scroll', noScroll);
      track.style.transform = '';
    };
  }, [moving, reel, small, speed]);

  const hold = useCallback((on: boolean) => () => (held.current = on), []);

  const frame = (f: Strip['frames'][number], copy: boolean) => (
    <li key={`${copy ? 'b' : 'a'}${f.title}`} aria-hidden={copy || undefined} className={`film-frame ${small ? 'is-small' : ''}`}>
      <Link
        to={
          f.service
            ? `${localizePath('/contact', locale)}?${new URLSearchParams({ need: f.service })}`
            : `${pathname}?${new URLSearchParams({ plan: f.occasion || f.title })}`
        }
        draggable={false}
        tabIndex={copy ? -1 : undefined}
        className="group focus-lock relative block h-full overflow-hidden rounded-[6px] text-cream no-underline"
      >
        <CmsImage
          image={{ ...f.image, alt: '' }}
          width={600}
          height={400}
          eager={near}
          sizes={small ? '(min-width: 1024px) 350px, 240px' : '(min-width: 1024px) 560px, 330px'}
          className="pointer-events-none h-full w-full select-none object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1a120d]/90 via-[#1a120d]/55 to-transparent px-4 pb-3 pt-14 md:px-5 md:pb-4">
          <span className={`block font-display leading-[0.95] ${small ? 'text-[1.45rem] md:text-[1.7rem]' : 'text-[1.9rem] md:text-[2.7rem]'}`}>{f.title}</span>
        </span>
      </Link>
    </li>
  );

  return (
    <div className={`relative ${small ? 'mt-3' : ''}`}>
      <div
        ref={frameRef}
        onPointerEnter={(e) => e.pointerType === 'mouse' && hold(true)()}
        onPointerLeave={hold(false)}
        className={moving ? 'cursor-grab touch-pan-y overflow-hidden active:cursor-grabbing' : 'overflow-x-auto'}
      >
        <ul ref={trackRef} aria-label={strip.name} className="film-track">
          {strip.frames.map((f) => frame(f, false))}
          {moving && strip.frames.map((f) => frame(f, true))}
        </ul>
      </div>
    </div>
  );
}
