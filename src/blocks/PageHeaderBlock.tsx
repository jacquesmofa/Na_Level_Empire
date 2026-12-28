import type { ReactNode } from 'react';
import type { SectionOf } from '@/content';
import LocalizedLink from '@/components/ui/LocalizedLink';
import SectionLabel from '@/components/ui/SectionLabel';
import Waveform from '@/components/ui/Waveform';

/** `below` lets a following block (the projects filters) sit inside the header. */
export default function PageHeaderBlock({ block, below }: { block: SectionOf<'pageHeader'>; below?: ReactNode }) {
  const full = block.size === 'full';
  const buttons = block.buttons ?? [];
  return (
    <section className={`relative isolate overflow-hidden ${full ? 'flex min-h-[70vh] flex-1 flex-col justify-center' : ''}`}>
      <div aria-hidden="true" className="leak absolute inset-0 -z-10" />
      {block.watermark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-6 -z-10 select-none font-display leading-none text-gold/10"
          style={{ fontSize: 'clamp(160px, 26vw, 400px)' }}
        >
          {block.watermark}
        </div>
      )}
      <div className="wrap grid items-end gap-x-16 gap-y-7 pb-10 pt-16 md:pt-24 lg:grid-cols-[1.25fr_0.75fr]" style={{ animation: 'fadeUp 0.7s ease both' }}>
        <div>
          <SectionLabel>{block.eyebrow}</SectionLabel>
          <h1 className="h-xl">
            {block.title}
            {block.titleAccent && <em className="metal-text block not-italic">{block.titleAccent}</em>}
          </h1>
        </div>
        {(block.text || buttons.length > 0) && (
          <div className="lg:pb-4">
            {block.text && <p className="text-[1.1rem] leading-[1.7] text-ink/75">{block.text}</p>}
            {buttons.length > 0 && (
              <div className="mt-7 flex flex-wrap gap-3">
                {buttons.map((b, i) => (
                  <LocalizedLink key={b.link + i} to={b.link} className={i === 0 ? 'btn-gold' : 'btn-line'}>
                    {b.label}
                  </LocalizedLink>
                ))}
              </div>
            )}
          </div>
        )}
        {below}
      </div>
      {!full && <Waveform className="h-16 md:h-20" />}
    </section>
  );
}
