import { useEffect, useRef, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import LocalizedLink from '@/components/ui/LocalizedLink';
import SectionLabel from '@/components/ui/SectionLabel';
import { photoSize } from '@/lib/image';
import { albumId } from './albumId';

const ratioOf = (url: string) => {
  const s = photoSize(url);
  return s ? s[0] / s[1] : 4 / 3;
};

/** Sum of width/height ratios that makes a row about 270 px high on a full-width page. */
const ROW = 4.7;

/** Splits an album into rows of similar height, so every row (the last one too) fills the width. */
function toRows(ratios: number[]): number[][] {
  const best = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= ratios.length; end++) {
    let sum = 0;
    let pick = { cost: Infinity, from: 0 };
    for (let from = end - 1; from >= 0 && sum < ROW * 2; from--) {
      sum += ratios[from];
      const cost = best[from].cost + (Math.log(sum / ROW) * 10) ** 2;
      if (cost < pick.cost) pick = { cost, from };
    }
    best.push(pick);
  }
  const rows: number[][] = [];
  for (let end = ratios.length; end > 0; end = best[end].from) rows.unshift(Array.from({ length: end - best[end].from }, (_, i) => best[end].from + i));
  return rows;
}

/** An album. Its label says which event it is; the photos carry no captions of their own. */
export default function GalleryBlock({ block }: { block: SectionOf<'gallery'> }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = block.images.length;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);
  const go = (step: number) => setOpen((i) => (i === null ? i : (i + step + n) % n));

  return (
    <section id={albumId(block.title) || undefined} className={`py-16 md:py-24 ${block.background === 'light' ? '' : 'bg-sand'}`}>
      <div className="wrap">
        {block.label && <SectionLabel className={block.title ? 'mb-6' : 'mb-10'}>{block.label}</SectionLabel>}
        {block.title && (
          <div className="mb-9 flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
            <h2 className="h-lg">{block.title}</h2>
            {block.details && <p className="m-0 pb-1.5 text-[1.05rem] font-semibold text-gold-ink">{block.details}</p>}
          </div>
        )}
        {block.text && <p className="-mt-3 mb-9 max-w-[44rem] text-[1.06rem] leading-[1.7] text-ink/75">{block.text}</p>}
        {/* Justified rows: every photo keeps its own shape, and each row fills the width. */}
        <div className="flex flex-col gap-2.5 md:gap-3.5">
          {toRows(block.images.map((image) => ratioOf(image.url))).map((row) => (
            <div key={row[0]} className="flex flex-wrap gap-2.5 md:flex-nowrap md:gap-3.5">
              {row.map((i) => {
                const image = block.images[i];
                const r = ratioOf(image.url);
                return (
                  <button
                    key={image.url}
                    type="button"
                    onClick={() => setOpen(i)}
                    aria-label={image.alt}
                    className="group block min-w-0 cursor-zoom-in md:!basis-0"
                    style={{ flexGrow: r, flexBasis: `${Math.round(r * 78)}px` }}
                  >
                    <span className="focus-lock block h-full overflow-hidden rounded-[12px] bg-linen">
                      <CmsImage
                        image={image}
                        width={Math.round(600 * r)}
                        height={600}
                        sizes={`(min-width: 768px) ${Math.round(r * 22)}vw, ${Math.round(Math.min(100, r * 50))}vw`}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        style={{ aspectRatio: r }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        {block.button && (
          <LocalizedLink to={block.button.link} className="btn-line mt-10">
            {block.button.label}
          </LocalizedLink>
        )}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1);
          if (e.key === 'ArrowLeft') go(-1);
        }}
        // A finger moved left or right changes the photo. Two fingers still zoom.
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
        }}
        onTouchEnd={(e) => {
          const from = touch.current;
          touch.current = null;
          if (!from) return;
          const dx = e.changedTouches[0].clientX - from.x;
          const dy = e.changedTouches[0].clientY - from.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
        }}
        aria-label={block.title ?? block.label}
        className="m-0 h-dvh max-h-none w-screen max-w-none touch-pinch-zoom bg-transparent p-0 text-cream backdrop:bg-ink/90"
      >
        {open !== null && (
          // The viewer fills the screen, so a swipe can start anywhere. Clicking beside the photo closes it.
          <div onClick={(e) => e.target === e.currentTarget && setOpen(null)} className="flex h-full w-full flex-col items-center justify-center px-4">
            <CmsImage
              image={block.images[open]}
              width={Math.round(1200 * ratioOf(block.images[open].url))}
              height={1200}
              sizes="92vw"
              priority
              className="h-auto max-h-[80dvh] w-auto max-w-[92vw] rounded-lg object-contain"
            />
            <div className="mt-4 flex w-full max-w-[32rem] shrink-0 items-center justify-between gap-4">
              <button type="button" onClick={() => go(-1)} aria-label="←" className="btn-cream !px-5 !py-3">
                ←
              </button>
              <span className="text-center">
                {block.title && <span className="block font-bold font-heading">{block.title}</span>}
                {open + 1} / {n}
              </span>
              <button type="button" onClick={() => go(1)} aria-label="→" className="btn-cream !px-5 !py-3">
                →
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
