import type { SectionOf } from '@/content';
import TargetTag from '@/components/ui/TargetTag';

/** "band": numbers in a ruled row on the page; "tiles": the same numbers as cards. */
export default function StatsBandBlock({ block, targetLabel }: { block: SectionOf<'statsBand'>; targetLabel: string }) {
  const tiles = block.style === 'tiles';
  const n = block.stats.length;
  return (
    <section className="py-10 md:py-14">
      <dl className={`wrap grid grid-cols-2 gap-y-8 ${n % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} ${tiles ? 'gap-4' : ''}`}>
        {block.stats.map((s) => (
          <div key={s.label} className={`rise flex flex-col-reverse justify-end ${tiles ? 'rounded-[18px] bg-white p-8' : 'border-l-2 border-gold pl-6'}`}>
            <dt className="mt-2 text-[1rem] leading-snug text-ink/75">
              {s.label}
              {s.kind === 'target' && <TargetTag label={targetLabel} />}
            </dt>
            <dd className="metal-text m-0 font-display leading-[0.85]" style={{ fontSize: 'clamp(4rem, 7vw, 6.6rem)' }}>
              {s.value}
              {s.suffix}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
