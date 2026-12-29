import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import LocalizedLink from '@/components/ui/LocalizedLink';
import SectionLabel from '@/components/ui/SectionLabel';
import { photoSize } from '@/lib/image';

export default function TextImageBlock({ block }: { block: SectionOf<'textImage'> }) {
  // "light" is the plain page; "dark" is the warm sand band.
  const band = block.background !== 'light';
  const imageLeft = block.imageSide === 'left';
  // Upright photos and posters keep their shape instead of being cut to a wide frame.
  const size = photoSize(block.image.url);
  const upright = !!size && size[1] > size[0];
  return (
    <section className={`py-20 md:py-28 ${band ? 'bg-sand' : ''}`}>
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className={`rise ${imageLeft ? 'lg:order-2' : ''}`}>
          {block.label && <SectionLabel>{block.label}</SectionLabel>}
          <h2 className="h-lg">{block.title}</h2>
          <div className="mt-7 space-y-4 text-[1.06rem] leading-[1.75] text-ink/75">
            {block.paragraphs.map((p, i) => (
              <p key={i} className="m-0">
                {p}
              </p>
            ))}
          </div>
          {block.button && (
            <LocalizedLink to={block.button.link} className="btn-line mt-9">
              {block.button.label}
            </LocalizedLink>
          )}
        </div>
        <div className={`rise group relative ${upright ? 'mx-auto w-full max-w-[460px]' : ''} ${imageLeft ? 'lg:order-1' : ''}`}>
          <div aria-hidden="true" className={`metal absolute -bottom-3 h-2/3 w-2/3 rounded-[22px] opacity-80 ${imageLeft ? '-left-3' : '-right-3'}`} />
          <div className="focus-lock relative overflow-hidden rounded-[18px] bg-sand">
            <CmsImage
              image={block.image}
              width={900}
              height={upright ? Math.round((900 * size[1]) / size[0]) : 720}
              sizes={upright ? '(min-width: 1024px) 34vw, 90vw' : '(min-width: 1024px) 45vw, 100vw'}
              className={upright ? 'h-auto w-full' : 'aspect-[5/4] w-full object-cover'}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
