import { useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import SectionLabel from '@/components/ui/SectionLabel';

const SHAPES = { '16:9': [100, 56.25], '9:16': [36, 64], '1:1': [60, 60], '4:5': [51.2, 64] } as const;

/** One shoot, every screen: the frame changes shape over the same picture, as an editor does for each platform. */
export default function FormatsBlock({ block }: { block: SectionOf<'formats'> }) {
  const [active, setActive] = useState(0);
  const [w, h] = SHAPES[block.formats[active].ratio];
  return (
    <section className="bg-sand py-20 md:py-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          {block.label && <SectionLabel>{block.label}</SectionLabel>}
          <h2 className="h-lg">{block.title}</h2>
          {block.text && <p className="mt-6 text-[1.06rem] leading-[1.7] text-ink/75">{block.text}</p>}
          <div className="mt-8 border-t border-gold/40" role="group" aria-label={block.title}>
            {block.formats.map((f, i) => (
              <button
                key={f.name}
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className="flex w-full cursor-pointer items-center gap-5 border-b border-gold/40 py-4 text-left"
              >
                <span aria-hidden="true" className="grid h-10 w-12 shrink-0 place-items-center">
                  <span
                    className={`block rounded-[3px] border-2 transition-colors ${i === active ? 'metal border-transparent' : 'border-ink/40'}`}
                    style={{ width: SHAPES[f.ratio][0] * 0.44, height: SHAPES[f.ratio][1] * 0.52 }}
                  />
                </span>
                <span>
                  <span className={`block text-[1.12rem] font-bold font-heading ${i === active ? 'text-gold-ink' : ''}`}>{f.name}</span>
                  <span className="block text-ink/75">{f.text}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="relative aspect-[100/66] w-full">
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[18px] opacity-25 blur-[2px]">
            <CmsImage image={{ ...block.image, alt: '' }} width={900} height={600} sizes="50vw" className="h-full w-full object-cover" />
          </div>
          <div
            className="focus-lock focus-on absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[14px] bg-linen shadow-[0_40px_80px_-30px_rgba(90,56,22,0.8)] transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
            style={{ width: `${w}%`, height: `${(h / 66) * 100}%` }}
          >
            <CmsImage image={block.image} width={1200} height={800} sizes="(min-width: 1024px) 55vw, 100vw" className="h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}
