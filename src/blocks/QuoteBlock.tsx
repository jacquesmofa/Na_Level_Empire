import type { SectionOf } from '@/content';

export default function QuoteBlock({ block }: { block: SectionOf<'quote'> }) {
  const paragraphs = block.paragraphs ?? [];
  return (
    <section className="py-20 md:py-24">
      <div className={`wrap grid gap-12 lg:gap-20 ${paragraphs.length ? 'lg:grid-cols-[0.95fr_1.05fr]' : ''}`}>
        {paragraphs.length > 0 && (
          <div className="rise space-y-4 text-[1.08rem] leading-[1.75] text-ink/75">
            {paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? 'm-0 text-[1.3rem] leading-[1.6] text-ink' : 'm-0'}>
                {p}
              </p>
            ))}
          </div>
        )}
        <figure className="rise m-0 border-l-[3px] border-gold pl-8 md:pl-12">
          <blockquote className="m-0 font-display text-balance text-ink" style={{ fontSize: 'clamp(2rem, 3.7vw, 3.5rem)', lineHeight: 1.02 }}>
            {block.quote}
          </blockquote>
          {block.source && <figcaption className="mt-6 font-bold text-gold-ink font-heading">{block.source}</figcaption>}
        </figure>
      </div>
    </section>
  );
}
