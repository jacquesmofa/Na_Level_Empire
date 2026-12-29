import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import SectionLabel from '@/components/ui/SectionLabel';
import { photoSize } from '@/lib/image';

/** Clapper stripes on top of each title card. */
const STRIPES = 'repeating-linear-gradient(115deg, #E9BD68 0 26px, #3B2C20 26px 52px)';

/** Films and awards on a strip of film: the one dark band of the site. */
export default function FilmographyBlock({ block }: { block: SectionOf<'filmography'> }) {
  return (
    <section className="bg-bark py-20 text-cream md:py-28">
      <div className="wrap">
        {block.label && <SectionLabel onDark>{block.label}</SectionLabel>}
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.2fr_0.8fr]">
          <h2 className="h-lg">{block.title}</h2>
          {block.text && <p className="m-0 text-[1.08rem] leading-[1.7] text-cream/80">{block.text}</p>}
        </div>
      </div>

      {block.works.length > 0 && (
        <div className="mt-12">
          <div aria-hidden="true" className="perf" />
          <ul className={`wrap my-6 grid list-none gap-5 ${block.posters ? 'sm:grid-cols-2 lg:grid-cols-12' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
            {block.works.map((w) => {
              // A page that lists every film shows upright posters whole; stills stay wide.
              const size = w.image && block.posters ? photoSize(w.image.url) : undefined;
              const upright = !!size && size[1] > size[0];
              const banner = !!size && !upright;
              const span = !block.posters
                ? ''
                : upright
                  ? 'lg:col-span-3'
                  : banner
                    ? 'sm:col-span-2 lg:col-span-12'
                    : 'last:sm:col-span-2 lg:col-span-4 last:lg:col-span-4';
              return (
                <li key={w.title} className={`rise group flex flex-col overflow-hidden rounded-[14px] bg-umber ${span}`}>
                  <div
                    aria-hidden="true"
                    className="h-7 origin-bottom-left transition-transform duration-300 group-hover:-rotate-[5deg]"
                    style={{ background: STRIPES }}
                  />
                  <div className={`flex flex-1 flex-col ${banner ? 'lg:grid lg:grid-cols-[1.7fr_1fr]' : ''}`}>
                    {w.image && (
                      <CmsImage
                        image={w.image}
                        width={600}
                        height={upright ? 800 : banner ? 240 : 400}
                        sizes={banner ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 100vw'}
                        className={
                          upright ? 'aspect-[3/4] w-full object-cover' : banner ? 'aspect-[5/2] w-full object-cover' : 'aspect-[3/2] w-full object-cover object-[50%_28%]'
                        }
                      />
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-[2.1rem] leading-[0.95]">{w.title}</h3>
                      <p className={`mt-3 font-semibold text-gold-light ${w.note ? '' : 'mb-5'}`}>
                        {w.genre}
                        {w.year && `, ${w.year}`}
                      </p>
                      {w.note && <p className="mb-6 mt-2 leading-[1.6] text-cream/80">{w.note}</p>}
                      <p className="mt-auto border-t border-cream/20 pt-4 text-[0.95rem] text-cream/80">{w.role}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div aria-hidden="true" className="perf" />
        </div>
      )}

      {block.awards && block.awards.length > 0 && (
        <div className="wrap mt-16">
          {block.awardsLabel && <h3 className="mb-7 font-display text-[2.2rem] leading-none text-gold-light">{block.awardsLabel}</h3>}
          <ol className="m-0 grid list-none gap-x-8 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {block.awards.map((a) => (
              <li key={a.year + a.title} className="rise border-t-2 border-gold-light pt-5">
                <span className="font-display text-[3rem] leading-none">{a.year}</span>
                <p className="mb-1 mt-3 text-[1.08rem] font-bold font-heading">{a.title}</p>
                <p className="m-0 leading-[1.6] text-cream/80">{a.text}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
