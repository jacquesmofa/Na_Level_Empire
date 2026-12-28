import { useId, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import SectionLabel from '@/components/ui/SectionLabel';

/** What colour grading does, shown on one picture: drag from the flat camera look to the finished one. */
export default function GradeSliderBlock({ block }: { block: SectionOf<'gradeSlider'> }) {
  const [at, setAt] = useState(52);
  const id = useId();
  const shot = (graded: boolean) => (
    <CmsImage
      image={graded ? block.image : { ...block.image, alt: '' }}
      width={1360}
      height={680}
      sizes="100vw"
      className="absolute inset-0 h-full w-full object-cover"
      style={{
        filter: graded ? 'contrast(1.12) saturate(1.28) brightness(1.02) sepia(0.12)' : 'contrast(0.62) saturate(0.42) brightness(1.12)',
      }}
    />
  );
  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        {block.label && <SectionLabel>{block.label}</SectionLabel>}
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.2fr_0.8fr]">
          <h2 className="h-lg">{block.title}</h2>
          {block.text && <p className="m-0 text-[1.08rem] leading-[1.7] text-ink/75">{block.text}</p>}
        </div>
        <div className="relative mt-12 aspect-[4/5] select-none overflow-hidden rounded-[28px] bg-sand sm:aspect-[2/1]">
          {shot(true)}
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
            {shot(false)}
          </div>
          <span aria-hidden="true" className="absolute left-5 top-5 rounded-full bg-cream/90 px-4 py-2 text-sm font-semibold text-ink md:left-8 md:top-8">
            {block.rawLabel}
          </span>
          <span aria-hidden="true" className="absolute right-5 top-5 rounded-full bg-ink/85 px-4 py-2 text-sm font-semibold text-cream md:right-8 md:top-8">
            {block.gradedLabel}
          </span>
          <div aria-hidden="true" className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-cream" style={{ left: `${at}%` }}>
            <span className="metal absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-lg ring-4 ring-cream">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
              </svg>
            </span>
          </div>
          <label htmlFor={id} className="sr-only">
            {block.rawLabel} / {block.gradedLabel}
          </label>
          <input
            id={id}
            type="range"
            min={4}
            max={96}
            value={at}
            onChange={(e) => setAt(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
          />
        </div>
      </div>
    </section>
  );
}
