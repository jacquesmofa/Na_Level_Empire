import type { SectionOf } from '@/content';
import SectionLabel from '@/components/ui/SectionLabel';

/** Questions people ask before booking. Also published as structured data (scripts/prerender.ts). */
export default function FaqBlock({ block }: { block: SectionOf<'faq'> }) {
  return (
    <section className="bg-sand py-20 md:py-28">
      <div className="wrap grid gap-x-20 gap-y-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          {block.label && <SectionLabel>{block.label}</SectionLabel>}
          <h2 className="h-lg m-0">{block.title}</h2>
        </div>
        <div className="border-t border-ink/20">
          {block.items.map((it, i) => (
            <details key={it.question} open={i === 0} className="faq border-b border-ink/15">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.12rem] font-bold leading-snug font-heading">
                {it.question}
                <span aria-hidden="true" className="faq-mark" />
              </summary>
              <p className="m-0 max-w-[44rem] pb-6 text-[1.06rem] leading-[1.7] text-ink/80">{it.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
