import { useEffect, useRef, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import LocalizedLink from '@/components/ui/LocalizedLink';
import SectionLabel from '@/components/ui/SectionLabel';
import { sitePath } from '@/lib/image';

/** A film on the big screen: trailers play when asked, short silent loops run only while they are on screen. */
export default function CinemaBlock({ block }: { block: SectionOf<'cinema'> }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v || !block.loop || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => undefined) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [block.loop]);

  const words = (
    <div>
      {block.label && <SectionLabel onDark>{block.label}</SectionLabel>}
      <h2 className="h-lg">{block.title}</h2>
      {block.text && <p className="mt-6 max-w-[36rem] text-[1.08rem] leading-[1.7] text-cream/80">{block.text}</p>}
      {block.button && (
        <LocalizedLink to={block.button.link} className="btn-cream mt-8">
          {block.button.label}
        </LocalizedLink>
      )}
    </div>
  );

  if (block.loop)
    return (
      <section className="overflow-hidden bg-[#2a1c0b] text-cream">
        <div className="grid items-center lg:grid-cols-[0.8fr_1.2fr]">
          <div className="order-2 px-6 py-14 md:px-12 lg:order-1 lg:pl-[max(3rem,calc((100vw-1360px)/2+3rem))]">{words}</div>
          <div className="relative order-1 lg:order-2">
            <video
              ref={video}
              src={sitePath(block.video)}
              poster={sitePath(block.image.url)}
              muted
              loop
              playsInline
              preload="none"
              aria-label={block.image.alt}
              className="block aspect-video w-full object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#2a1c0b] via-transparent to-transparent lg:bg-gradient-to-r" />
          </div>
        </div>
      </section>
    );

  return (
    <section className="bg-bark py-20 text-cream md:py-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[0.62fr_1.38fr] lg:gap-16">
        {words}
        <div className="group relative overflow-hidden rounded-[18px] bg-ink ring-1 ring-cream/15">
          {playing ? (
            <video src={sitePath(block.video)} poster={sitePath(block.image.url)} controls autoPlay playsInline className="block aspect-video w-full" />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} aria-label={block.playLabel} className="focus-lock block w-full cursor-pointer">
              <CmsImage
                image={block.image}
                width={1280}
                height={720}
                sizes="(min-width: 1024px) 62vw, 100vw"
                className="aspect-video w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.03]"
              />
              <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-ink/20">
                <span className="metal grid h-20 w-20 place-items-center rounded-full text-white shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)] transition-transform duration-300 group-hover:scale-110 md:h-24 md:w-24">
                  <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9" fill="currentColor">
                    <path d="M7 4.5v15l12.5-7.5z" />
                  </svg>
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
