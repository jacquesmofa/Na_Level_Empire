import type { SectionOf } from '@/content';
import LocalizedLink from '@/components/ui/LocalizedLink';
import Waveform from '@/components/ui/Waveform';

export default function CallToActionBlock({ block }: { block: SectionOf<'callToAction'> }) {
  const gold = block.style !== 'dark';
  return (
    <section className="py-12 md:py-16">
      <div className="wrap">
        <div
          className={`rise relative isolate overflow-hidden rounded-[28px] px-7 py-14 md:px-16 md:py-20 ${gold ? 'bg-[linear-gradient(110deg,#E2AE50,#F0CE86_48%,#DFA746)]' : 'bg-bark text-cream'}`}
        >
          <Waveform className="absolute inset-x-0 bottom-0 -z-10 h-full opacity-30" color={gold ? '#FFF4D8' : '#8A6A48'} soft={gold ? '#EBC477' : '#4B3929'} />
          <div className="flex flex-col justify-between gap-9 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <h2 className="h-lg">{block.title}</h2>
              {block.text && <p className={`mt-5 max-w-xl text-[1.1rem] leading-[1.65] ${gold ? 'text-ink/85' : 'text-cream/80'}`}>{block.text}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              {block.buttons.map((b, i) => (
                <LocalizedLink key={b.link + i} to={b.link} className={gold ? (i === 0 ? 'btn-ink' : 'btn-line') : i === 0 ? 'btn-gold' : 'btn-cream'}>
                  {b.label}
                </LocalizedLink>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
