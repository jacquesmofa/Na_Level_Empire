import type { SectionOf } from '@/content';
import SectionLabel from '@/components/ui/SectionLabel';

export default function RichTextBlock({ block }: { block: SectionOf<'richText'> }) {
  return (
    <section className="py-16 md:py-20">
      <div className="wrap grid gap-x-16 gap-y-6 lg:grid-cols-[0.32fr_1fr]">
        <div>{block.label && <SectionLabel className="lg:sticky lg:top-28">{block.label}</SectionLabel>}</div>
        <div className={`space-y-5 ${block.width === 'wide' ? 'max-w-4xl' : 'max-w-[44rem]'}`}>
          {block.paragraphs.map((p, i) => (
            <p key={i} className={`m-0 ${i === 0 ? 'text-[1.32rem] leading-[1.6] text-ink' : 'text-[1.08rem] leading-[1.8] text-ink/75'}`}>
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
