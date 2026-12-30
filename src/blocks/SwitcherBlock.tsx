import { useEffect, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import Waveform from '@/components/ui/Waveform';
import BlockHead from './BlockHead';

/** The control desk of a live stream: press a camera and the programme picture cuts to it. */
export default function SwitcherBlock({ block }: { block: SectionOf<'switcher'> }) {
  const [live, setLive] = useState(0);
  const [auto, setAuto] = useState(false);
  const count = block.cameras.length;

  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setLive((i) => (i + 1) % count), 2600);
    return () => clearInterval(t);
  }, [auto, count]);

  const cut = (i: number) => {
    setAuto(false);
    setLive(i);
  };

  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        <BlockHead label={block.label} title={block.title} text={block.text} />
        <div className="mt-12 grid gap-4 rounded-[28px] bg-ink p-3 text-cream shadow-[0_40px_90px_-50px_rgba(43,33,26,0.9)] md:p-5 lg:grid-cols-[1.9fr_1fr] lg:gap-5">
          <div className="relative overflow-hidden rounded-[18px] bg-bark">
            <div className="relative aspect-[4/3] sm:aspect-video">
              {block.cameras.map((c, i) => (
                // A live cut is instant: no fade.
                <div key={c.name} aria-hidden={i !== live} className="absolute inset-0" style={{ visibility: i === live ? 'visible' : 'hidden' }}>
                  <CmsImage image={c.image} width={1280} height={720} sizes="(min-width: 1024px) 62vw, 100vw" eager={i > 0 && auto} className="h-full w-full object-cover" />
                </div>
              ))}
              <p className="absolute left-3 top-3 z-[2] m-0 flex items-center gap-2.5 rounded-full bg-ink/90 px-4 py-2 text-[0.95rem] font-bold md:left-6 md:top-6">
                <span aria-hidden="true" className="rec-dot" />
                {block.onAirLabel}
              </p>
            </div>
            {/* Under the picture on a phone, over it on a larger screen. */}
            <div className="px-4 py-4 sm:absolute sm:inset-x-0 sm:bottom-0 sm:z-[2] sm:bg-gradient-to-t sm:from-ink sm:via-ink/75 sm:to-transparent sm:px-7 sm:pb-6 sm:pt-16">
              <p aria-live={auto ? 'off' : 'polite'} className="m-0">
                <strong className="block font-display text-[2rem] font-normal leading-none md:text-[2.8rem]">{block.cameras[live].name}</strong>
                <span className="mt-2 block min-h-[2.75em] max-w-xl leading-snug text-cream/90 sm:min-h-0">{block.cameras[live].text}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 p-1 lg:p-0">
            <p id="switcher-cameras" className="m-0 px-1 pt-1 font-bold text-gold-light font-heading">
              {block.camerasLabel}
            </p>
            <div role="group" aria-labelledby="switcher-cameras" className="grid flex-1 grid-cols-3 gap-2.5 lg:grid-cols-1">
              {block.cameras.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={i === live}
                  onClick={() => cut(i)}
                  className={`group relative min-h-[104px] cursor-pointer overflow-hidden rounded-[14px] border-0 bg-bark p-0 text-left text-cream outline-offset-4 ring-[3px] ring-inset transition-shadow focus-visible:outline-gold-light ${i === live ? 'ring-rec' : 'ring-cream/15 hover:ring-gold-light'}`}
                >
                  <CmsImage image={{ ...c.image, alt: '' }} width={480} height={270} sizes="(min-width: 1024px) 28vw, 33vw" className={`absolute inset-0 -z-0 h-full w-full object-cover transition-opacity duration-300 ${i === live ? 'opacity-90' : 'opacity-45 group-hover:opacity-70'}`} />
                  <span className={`absolute bottom-[3px] left-[3px] rounded-tr-[12px] px-3 py-1.5 text-[0.9rem] font-bold leading-tight ${i === live ? 'bg-rec text-white' : 'bg-ink/90'}`}>{c.name}</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setAuto((a) => !a)} className={`${auto ? 'btn-gold' : 'btn-cream'} focus-visible:outline-gold-light`}>
              {auto ? block.stopLabel : block.autoLabel}
            </button>
            <Waveform className="hidden h-10 lg:block" color="#E9BD68" soft="#4B3929" />
          </div>
        </div>
      </div>
    </section>
  );
}
