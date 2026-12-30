import type { SectionOf } from '@/content';
import LocalizedLink from '@/components/ui/LocalizedLink';
import SectionLabel from '@/components/ui/SectionLabel';

/** Title on one side, a ruled list on the other. */
export default function DetailListBlock({ block }: { block: SectionOf<'detailList'> }) {
  return (
    <section className="py-20 md:py-28">
      <div className="wrap grid gap-x-20 gap-y-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-[120px] lg:self-start">
          {block.label && <SectionLabel>{block.label}</SectionLabel>}
          <h2 className="h-lg m-0">{block.title}</h2>
          {block.text && <p className="mb-0 mt-6 text-[1.08rem] leading-[1.7] text-ink/75">{block.text}</p>}
          {block.button && (
            <LocalizedLink to={block.button.link} className="btn-line mt-8">
              {block.button.label}
            </LocalizedLink>
          )}
        </div>
        <ul className="m-0 list-none border-t border-ink/20 p-0">
          {block.items.map((it) => (
            <li key={it.title} className="grid gap-x-10 gap-y-2 border-b border-linen py-6 md:grid-cols-[0.8fr_1.2fr] md:py-7">
              <h3 className="m-0 text-[1.2rem] font-bold leading-snug font-heading">{it.title}</h3>
              <p className="m-0 text-[1.04rem] leading-[1.7] text-ink/80">{it.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
