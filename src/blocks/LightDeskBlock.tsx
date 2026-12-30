import { useId, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import BlockHead from './BlockHead';

type Levels = { front: number; wash: number; back: number; sound: number };
const KEYS = ['front', 'wash', 'back', 'sound'] as const;
/** Shape of the sound meter: speech-like, always the same. */
const BARS = Array.from({ length: 40 }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.61 + 0.4)));

/** A working desk: three light faders and one for sound, over a stage that starts in the dark. */
export default function LightDeskBlock({ block }: { block: SectionOf<'lightDesk'> }) {
  const [preset, setPreset] = useState<number | null>(0);
  const [levels, setLevels] = useState<Levels>(block.presets[0]);
  const id = useId();
  const labels = { front: block.frontLabel, wash: block.washLabel, back: block.backLabel, sound: block.soundLabel };
  const { front, wash, back, sound } = levels;

  const pick = (i: number) => {
    setPreset(i);
    setLevels(block.presets[i]);
  };
  const slide = (k: (typeof KEYS)[number], v: number) => {
    setPreset(null);
    setLevels((l) => ({ ...l, [k]: v }));
  };

  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        <BlockHead label={block.label} title={block.title} text={block.text} />
        <div className="mt-12 rounded-[28px] bg-ink p-3 text-cream shadow-[0_40px_90px_-50px_rgba(43,33,26,0.9)] md:p-5">
          <div className="grid gap-3 md:gap-5 lg:grid-cols-[1.85fr_1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-black sm:aspect-video lg:aspect-auto lg:min-h-[470px]">
              <CmsImage
                image={block.image}
                width={1280}
                height={720}
                sizes="(min-width: 1024px) 62vw, 100vw"
                className="light-stage absolute inset-0 h-full w-full object-cover"
                style={{ filter: `brightness(${(0.07 + front * 0.0112).toFixed(3)}) saturate(${(0.5 + front * 0.0065).toFixed(3)})` }}
              />
              <div aria-hidden="true" className="light-wash absolute inset-0" style={{ opacity: wash / 100 }} />
              <div aria-hidden="true" className="light-back absolute inset-0" style={{ opacity: back / 100 }} />
              <div aria-hidden="true" className="absolute inset-x-5 bottom-4 flex h-14 items-end justify-between gap-[3px] md:inset-x-7 md:bottom-6 md:h-20">
                {BARS.map((b, i) => (
                  <i
                    key={i}
                    className="flex-1 origin-bottom rounded-full bg-gold-light transition-transform duration-500"
                    style={{ height: `${Math.round(b * 100)}%`, transform: `scaleY(${(0.04 + sound * 0.0096).toFixed(3)})` }}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-1 rounded-[18px] bg-bark px-2 py-6 md:px-5">
              {KEYS.map((k) => (
                <div key={k} className="flex flex-col items-center gap-4 text-center">
                  <span aria-hidden="true" className="font-display text-[1.7rem] leading-none text-gold-light">
                    {levels[k]}
                  </span>
                  <input
                    id={`${id}-${k}`}
                    type="range"
                    min={0}
                    max={100}
                    value={levels[k]}
                    onChange={(e) => slide(k, Number(e.target.value))}
                    className="fader focus-visible:outline-gold-light"
                  />
                  <label htmlFor={`${id}-${k}`} className="flex min-h-[2.4em] items-start text-[0.92rem] font-semibold leading-tight">
                    {labels[k]}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <p id={`${id}-presets`} className="mb-3 mt-5 px-1 font-bold text-gold-light font-heading md:mt-6">
            {block.presetsLabel}
          </p>
          <div role="group" aria-labelledby={`${id}-presets`} className="grid gap-2.5 md:grid-cols-3 md:gap-4">
            {block.presets.map((p, i) => (
              <button
                key={p.name}
                type="button"
                aria-pressed={preset === i}
                onClick={() => pick(i)}
                className={`cursor-pointer rounded-[16px] border px-5 py-4 text-left transition-colors focus-visible:outline-gold-light ${preset === i ? 'border-gold-light bg-gold-light text-ink' : 'border-cream/25 bg-transparent text-cream hover:border-gold-light'}`}
              >
                <strong className="block text-[1.05rem] font-heading">{p.name}</strong>
                <span className={`mt-1 block leading-snug ${preset === i ? 'text-ink/85' : 'text-cream/80'}`}>{p.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
