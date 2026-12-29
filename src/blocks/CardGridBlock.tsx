import type { ReactNode } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import Icon from '@/components/ui/Icon';
import LocalizedLink from '@/components/ui/LocalizedLink';
import SectionLabel from '@/components/ui/SectionLabel';

type Card = SectionOf<'cardGrid'>['cards'][number];

/** Wraps a card in a link when the editor gave it one. */
function CardShell({ card, className, children }: { card: Card; className: string; children: ReactNode }) {
  return card.link ? (
    <LocalizedLink to={card.link} className={`group block text-ink no-underline ${className}`}>
      {children}
    </LocalizedLink>
  ) : (
    <div className={`group ${className}`}>{children}</div>
  );
}

const cols = (n: number) =>
  n % 4 === 0 ? 'lg:grid-cols-4' : n % 3 === 0 ? 'lg:grid-cols-3' : n === 5 ? 'lg:grid-cols-6 [&>*]:lg:col-span-2 [&>*:nth-child(n+4)]:lg:col-span-3' : 'lg:grid-cols-3';

export default function CardGridBlock({ block }: { block: SectionOf<'cardGrid'> }) {
  switch (block.style) {
    case 'services':
      return (
        <section className="py-20 md:py-28">
          <div className="wrap">
            {block.label && (
              <SectionLabel as="h2" className="mb-10">
                {block.label}
              </SectionLabel>
            )}
            <div className={`grid gap-x-7 gap-y-12 sm:grid-cols-2 ${cols(block.cards.length)}`}>
              {block.cards.map((card) => (
                <CardShell key={card.title} card={card} className="rise">
                  {card.image && (
                    <div className="focus-lock overflow-hidden rounded-[18px] bg-sand">
                      <CmsImage
                        image={card.image}
                        width={600}
                        height={450}
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                      />
                    </div>
                  )}
                  <div className="mt-6 flex items-start gap-4">
                    {card.icon && (
                      <span className="metal grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl text-white">
                        <Icon name={card.icon} />
                      </span>
                    )}
                    <div>
                      <h3 className="text-[1.2rem] font-bold leading-snug font-heading transition-colors group-hover:text-gold-ink">{card.title}</h3>
                      <p className="mt-2 leading-[1.65] text-ink/75">{card.text}</p>
                    </div>
                  </div>
                </CardShell>
              ))}
            </div>
          </div>
        </section>
      );

    // Steps on an editing timeline: each step is a clip on the track.
    case 'pillars':
      return (
        <section className="bg-sand py-20 md:py-28">
          <div className="wrap">
            {block.label && (
              <SectionLabel as="h2" className="mb-12">
                {block.label}
              </SectionLabel>
            )}
            <ol
              className={`m-0 grid list-none gap-4 p-0 ${block.cards.length === 5 ? 'lg:grid-cols-5' : block.cards.length % 4 === 0 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3'}`}
            >
              {block.cards.map((card, i) => (
                <li key={card.title} className="rise flex">
                  <CardShell
                    card={card}
                    className="flex w-full flex-col rounded-[18px] bg-white p-7 transition-shadow duration-300 hover:shadow-[0_24px_50px_-30px_rgba(90,56,22,0.6)]"
                  >
                    <div aria-hidden="true" className="mb-7 flex items-center gap-3">
                      <span className="metal-text font-display text-[2.7rem] leading-none">{i + 1}</span>
                      <span className="metal h-[3px] flex-1 origin-left scale-x-50 rounded-full transition-transform duration-700 group-hover:scale-x-100" />
                    </div>
                    <h3 className="text-[1.12rem] font-bold leading-snug font-heading">{card.title}</h3>
                    <p className="mt-2.5 text-[0.98rem] leading-[1.65] text-ink/75">{card.text}</p>
                  </CardShell>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    case 'perks':
      return (
        <section className="py-20 md:py-28">
          <div className="wrap">
            {block.label && (
              <SectionLabel as="h2" className="mb-10">
                {block.label}
              </SectionLabel>
            )}
            <div className={`grid gap-4 sm:grid-cols-2 ${cols(block.cards.length)}`}>
              {block.cards.map((card) => (
                <CardShell
                  key={card.title}
                  card={card}
                  className="rise rounded-[18px] border border-linen bg-white/70 p-8 transition-colors duration-300 hover:border-gold"
                >
                  {card.icon && <Icon name={card.icon} className="text-[2rem] text-gold" />}
                  <h3 className="mt-5 text-[1.15rem] font-bold font-heading">{card.title}</h3>
                  <p className="mt-2 leading-[1.65] text-ink/75">{card.text}</p>
                </CardShell>
              ))}
            </div>
          </div>
        </section>
      );

    case 'values':
      return (
        <section className="bg-sand py-20 md:py-28">
          <div className="wrap grid gap-12 lg:grid-cols-[0.32fr_1fr]">
            <div>
              {block.label && (
                <SectionLabel as="h2" className="lg:sticky lg:top-28">
                  {block.label}
                </SectionLabel>
              )}
            </div>
            <ul className="m-0 list-none p-0">
              {block.cards.map((card) => (
                <li key={card.title} className="rise border-t border-gold/40 last:border-b">
                  <CardShell card={card} className="grid gap-x-10 gap-y-2 py-7 md:grid-cols-[0.8fr_1fr] md:py-9">
                    <h3 className="font-display text-[2rem] leading-none transition-transform duration-500 group-hover:translate-x-2 md:text-[2.5rem]">{card.title}</h3>
                    <p className="text-[1.04rem] leading-[1.7] text-ink/75">{card.text}</p>
                  </CardShell>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
  }
}
