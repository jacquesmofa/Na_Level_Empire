import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import LocalizedLink from '@/components/ui/LocalizedLink';
import LoopFilm from '@/components/ui/LoopFilm';
import SectionLabel from '@/components/ui/SectionLabel';
import Waveform from '@/components/ui/Waveform';

/** Top of a service page: the headline crosses the page, the photo runs off one edge of the screen. */
export default function ServiceHeroBlock({ block }: { block: SectionOf<'serviceHero'> }) {
  const left = block.imageSide === 'left';
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="leak absolute inset-0 -z-10" />
      <div className="wrap pt-10 md:pt-14 lg:pt-11" style={{ animation: 'fadeUp 0.7s ease both' }}>
        <SectionLabel>{block.eyebrow}</SectionLabel>
        <h1 className="h-xl">
          {block.title} <span className="metal-text block">{block.titleAccent}</span>
        </h1>
      </div>
      <div className={`service-bleed mt-8 grid items-start gap-x-14 gap-y-9 md:mt-9 ${left ? 'is-left' : ''}`}>
        <div className={`focus-lock focus-on relative overflow-hidden bg-sand ${left ? 'lg:rounded-r-[28px]' : 'lg:order-2 lg:rounded-l-[28px]'}`}>
          <CmsImage image={block.image} width={1500} height={940} sizes="(min-width: 1024px) 64vw, 100vw" priority className="aspect-[4/3] w-full object-cover md:aspect-[16/10]" />
          {block.film && <LoopFilm {...block.film} overPhoto className="absolute inset-0 h-full w-full object-cover" />}
        </div>
        <div className={`px-6 md:px-12 lg:px-0 ${left ? 'lg:pr-12' : 'lg:order-1 lg:pl-12'}`}>
          <p className="m-0 text-[1.12rem] leading-[1.7] text-ink/80">{block.text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {block.buttons.map((b, i) => (
              <LocalizedLink key={b.link} to={b.link} className={i === 0 ? 'btn-gold' : 'btn-line'}>
                {b.label}
              </LocalizedLink>
            ))}
          </div>
          <dl className="m-0 mt-9 border-t border-linen">
            {block.facts.map((f) => (
              <div key={f.label} className="grid gap-x-5 gap-y-0.5 border-b border-linen py-3.5 sm:grid-cols-[8.5rem_1fr]">
                <dt className="font-bold font-heading">{f.label}</dt>
                <dd className="m-0 text-ink/75">{f.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Waveform className="mt-10 h-14 md:h-16" />
    </section>
  );
}
