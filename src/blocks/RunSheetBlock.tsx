import { useEffect, useRef, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import BlockHead from './BlockHead';

/**
 * The day, scene by scene. On a large screen the photo and its slate stay in view and change with the
 * scene being read; on a phone each scene carries its own photo.
 */
export default function RunSheetBlock({ block }: { block: SectionOf<'runSheet'> }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(items.current.indexOf(e.target as HTMLLIElement));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [block.scenes]);

  const slate = (i: number) => (
    <p aria-hidden="true" className="absolute bottom-0 left-0 z-[4] m-0 flex items-stretch overflow-hidden rounded-tr-[18px] bg-ink font-display text-cream">
      <span className="clapper-base !h-auto w-12 md:w-16" />
      <span className="px-5 py-3 text-[1.7rem] leading-none md:text-[2.2rem]">
        {block.sceneLabel} {i + 1}
      </span>
    </p>
  );

  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        <BlockHead label={block.label} title={block.title} text={block.text} />
        <div className="mt-12 grid gap-x-16 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="hidden lg:block">
            <div className="focus-lock focus-on sticky top-[116px] aspect-[5/4] max-h-[calc(100vh-150px)] w-full overflow-hidden rounded-[28px] bg-sand">
              {block.scenes.map((s, i) => (
                <div key={s.title} aria-hidden={i !== active} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: i === active ? 1 : 0 }}>
                  <CmsImage image={s.image} width={1000} height={800} sizes="50vw" className="h-full w-full object-cover" />
                </div>
              ))}
              {slate(active)}
            </div>
          </div>
          <ol className="m-0 list-none p-0">
            {block.scenes.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className="border-t border-linen py-9 first:border-t-0 first:pt-0 lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center lg:first:border-t-0"
              >
                <div className="relative mb-6 overflow-hidden rounded-[20px] bg-sand lg:hidden">
                  <CmsImage image={s.image} width={900} height={680} sizes="100vw" className="aspect-[4/3] w-full object-cover" />
                  {slate(i)}
                </div>
                <h3 className="m-0 font-display text-[2.3rem] leading-none md:text-[3rem]">{s.title}</h3>
                <p className="mb-0 mt-4 max-w-[34rem] text-[1.08rem] leading-[1.7] text-ink/80">{s.text}</p>
                <p className="mb-2 mt-6 text-[0.95rem] font-bold font-heading">{block.crewLabel}</p>
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {s.crew.map((c) => (
                    <li key={c} className="rounded-full bg-sand px-4 py-2 text-[0.95rem]">
                      {c}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
