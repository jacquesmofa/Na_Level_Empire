import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import { albumId } from './albumId';

/** The album covers at the top of the gallery page: each leads to its album further down. */
export default function AlbumIndex({ albums }: { albums: SectionOf<'gallery'>[] }) {
  return (
    <ul className="m-0 mt-6 flex min-w-0 list-none lg:col-span-full snap-x gap-3 overflow-x-auto p-0 pb-3 md:gap-4 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:overflow-visible lg:pb-0">
      {albums.map((a) => (
        <li key={a.title} className="w-[44vw] max-w-[210px] shrink-0 snap-start lg:w-auto lg:max-w-none">
          <a href={`#${albumId(a.title)}`} className="group block text-ink no-underline">
            <span className="focus-lock block overflow-hidden rounded-[14px] bg-linen">
              <CmsImage
                image={{ ...a.images[0], alt: '' }}
                width={420}
                height={300}
                sizes="210px"
                className="aspect-[7/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </span>
            <span className="mt-2.5 block text-[0.98rem] font-bold leading-snug font-heading group-hover:text-gold-ink">{a.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
