import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import LocalizedLink from '@/components/ui/LocalizedLink';
import SectionLabel from '@/components/ui/SectionLabel';

/**
 * "What are you planning?": the visitor picks an occasion, adjusts what they need, and the quote form
 * opens with it all filled in (/contact?occasion=…&need=…, read by FormBlock).
 */
export default function CoverageBlock({ block }: { block: SectionOf<'coverage'> }) {
  const [active, setActive] = useState(0);
  const [needs, setNeeds] = useState<string[]>(block.occasions[0].services);
  const all = [...new Set(block.occasions.flatMap((o) => o.services))];
  const occasion = block.occasions[active];
  const section = useRef<HTMLElement>(null);
  const { search, key } = useLocation();

  // A picture of the moving film (FilmStripBlock) or the guide links here with ?plan=Weddings: that
  // occasion is chosen and the planner comes into view. Any other value only brings it into view.
  useEffect(() => {
    const plan = new URLSearchParams(search).get('plan');
    if (!plan) return;
    const i = block.occasions.findIndex((o) => o.name === plan);
    if (i >= 0) {
      setActive(i);
      setNeeds(block.occasions[i].services);
    }
    const frame = requestAnimationFrame(() => section.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    return () => cancelAnimationFrame(frame);
  }, [search, key, block.occasions]);

  const pick = (i: number) => {
    setActive(i);
    setNeeds(block.occasions[i].services);
  };
  const toggle = (s: string) => setNeeds((n) => (n.includes(s) ? n.filter((x) => x !== s) : [...n, s]));
  const query = new URLSearchParams([['occasion', occasion.name], ...needs.map((n) => ['need', n])]).toString();

  return (
    <section ref={section} id="planner" className="scroll-mt-16 py-20 md:py-28">
      <div className="wrap">
        {block.label && <SectionLabel>{block.label}</SectionLabel>}
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.2fr_0.8fr]">
          <h2 className="h-lg">{block.title}</h2>
          {block.text && <p className="m-0 text-[1.08rem] leading-[1.7] text-ink/75">{block.text}</p>}
        </div>

        <div className="mt-12 grid overflow-hidden rounded-[28px] bg-white shadow-[0_40px_90px_-60px_rgba(90,56,22,0.7)] ring-1 ring-linen lg:grid-cols-[1fr_1.05fr]">
          <div className="order-2 p-6 md:p-10 lg:order-1">
            <div className="flex flex-wrap gap-2" role="group" aria-label={block.title}>
              {block.occasions.map((o, i) => (
                <button
                  key={o.name}
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => pick(i)}
                  className={`cursor-pointer rounded-full border px-4 py-2.5 text-[0.95rem] font-semibold transition-colors duration-200 ${
                    i === active ? 'border-ink bg-ink text-cream' : 'border-linen bg-paper text-ink hover:border-gold'
                  }`}
                >
                  {o.name}
                </button>
              ))}
            </div>
            <p className="mb-3 mt-9 font-bold font-heading">{block.servicesLabel}</p>
            <div className="grid gap-x-6 sm:grid-cols-2">
              {all.map((s) => {
                const on = needs.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => toggle(s)}
                    className="flex cursor-pointer items-center justify-between gap-4 border-b border-linen py-3 text-left"
                  >
                    <span className={on ? 'text-ink' : 'text-ink/65'}>{s}</span>
                    <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${on ? 'metal' : 'bg-linen'}`}>
                      <i
                        className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-[left] duration-300 ${on ? 'left-[23px]' : 'left-[3px]'}`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
            <LocalizedLink to={`/contact?${query}`} className="btn-gold mt-9 w-full sm:w-auto">
              {block.buttonLabel}
            </LocalizedLink>
          </div>
          <div className="focus-lock focus-on relative order-1 min-h-[260px] overflow-hidden bg-sand sm:min-h-[380px] lg:order-2">
            {block.occasions.map((o, i) => (
              <div key={o.name} aria-hidden={i !== active} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: i === active ? 1 : 0 }}>
                <CmsImage image={o.image} width={900} height={900} sizes="(min-width: 1024px) 46vw, 100vw" className="h-full w-full object-cover" />
              </div>
            ))}
            <p
              aria-live="polite"
              className="absolute bottom-9 left-10 right-10 z-[4] m-0 font-display text-[2.6rem] leading-none text-cream drop-shadow-[0_2px_12px_rgba(43,33,26,0.8)] md:text-[3.6rem]"
            >
              {occasion.name}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
