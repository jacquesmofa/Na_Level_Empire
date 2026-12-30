import { useLocation } from 'react-router-dom';
import { getCustomPages, type SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import LocalizedLink from '@/components/ui/LocalizedLink';
import { useLocale } from '@/lib/locale';
import BlockHead from './BlockHead';

/** One panel per service page. On a service page, the other ones. */
export default function ServiceLinksBlock({ block }: { block: SectionOf<'serviceLinks'> }) {
  const locale = useLocale();
  const { pathname } = useLocation();
  const pages = getCustomPages(locale).filter((p) => p.service && !pathname.replace(/\/$/, '').endsWith(`/${p.slug}`));
  if (!pages.length) return null;

  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        <BlockHead label={block.label} title={block.title} text={block.text} />
        <ul className={`service-links m-0 mt-12 grid list-none gap-4 p-0 md:grid-cols-2 ${pages.length === 3 ? 'is-three' : ''}`}>
          {pages.map((p) => {
            const hero = p.sections.find((s) => s.type === 'serviceHero');
            return (
              <li key={p.slug} className="min-w-0">
                <LocalizedLink to={`/${p.slug}`} className="group relative block h-full min-h-[300px] overflow-hidden rounded-[24px] bg-bark text-cream no-underline md:min-h-[360px]">
                  <span className="focus-lock absolute inset-0 block">
                    {hero && (
                      <CmsImage image={{ ...hero.image, alt: '' }} width={900} height={600} sizes="(min-width: 768px) 50vw, 100vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    )}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 z-[4] block bg-gradient-to-t from-ink via-ink/80 to-transparent p-6 pt-24 md:p-8 md:pt-28">
                    <strong className="block font-display text-[2.2rem] font-normal leading-none md:text-[2.8rem]">{p.service?.name}</strong>
                    <span className="mt-3 block max-w-[30rem] leading-snug text-cream/90">{p.service?.summary}</span>
                  </span>
                </LocalizedLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
