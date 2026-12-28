import { useEffect, useRef, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import SectionLabel from '@/components/ui/SectionLabel';

/** An album. Its label says which event it is; the photos carry no captions of their own. */
export default function GalleryBlock({ block }: { block: SectionOf<'gallery'> }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const n = block.images.length;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);
  const go = (step: number) => setOpen((i) => (i === null ? i : (i + step + n) % n));

  return (
    <section className={`py-20 ${block.background === 'light' ? '' : 'bg-sand'}`}>
      <div className="wrap">
        {block.label && <SectionLabel className="mb-10">{block.label}</SectionLabel>}
        <div className="columns-2 gap-3 md:columns-3 md:gap-4 lg:columns-4">
          {block.images.map((image, i) => (
            <button
              key={image.url + i}
              type="button"
              onClick={() => setOpen(i)}
              aria-label={image.alt}
              className="group mb-3 block w-full cursor-zoom-in break-inside-avoid md:mb-4"
            >
              <span className="focus-lock block overflow-hidden rounded-[14px] bg-linen">
                <CmsImage
                  image={image}
                  width={600}
                  height={i % 3 === 1 ? 760 : 460}
                  sizes="(min-width: 1024px) 24vw, 50vw"
                  className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${i % 3 === 1 ? 'aspect-[4/5]' : 'aspect-[4/3]'}`}
                />
              </span>
            </button>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1);
          if (e.key === 'ArrowLeft') go(-1);
        }}
        aria-label={block.label}
        className="m-auto max-h-none max-w-none bg-transparent p-0 text-cream backdrop:bg-ink/90"
      >
        {open !== null && (
          <>
            <CmsImage
              image={block.images[open]}
              width={1600}
              height={1100}
              sizes="92vw"
              priority
              className="max-h-[82vh] w-auto max-w-[92vw] rounded-lg object-contain"
            />
            <div className="mt-4 flex items-center justify-center gap-6">
              <button type="button" onClick={() => go(-1)} aria-label="←" className="btn-cream !px-5 !py-3">
                ←
              </button>
              <span>
                {open + 1} / {n}
              </span>
              <button type="button" onClick={() => go(1)} aria-label="→" className="btn-cream !px-5 !py-3">
                →
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
