import { useEffect, useState } from 'react';
import type { SectionOf } from '@/content';
import CmsImage from '@/components/ui/CmsImage';
import BlockHead from './BlockHead';

/** An edit table: pick a finished film and watch which shots of the day stay in it. */
export default function CutRoomBlock({ block }: { block: SectionOf<'cutRoom'> }) {
  const [version, setVersion] = useState(0);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const v = block.versions[version];
  const picks = v.picks.filter((p) => p <= block.clips.length);
  const shown = picks[Math.min(at, picks.length - 1)] - 1;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setAt((i) => (i + 1) % picks.length), 1100);
    return () => clearInterval(t);
  }, [playing, picks.length]);

  const choose = (i: number) => {
    setVersion(i);
    setAt(0);
  };

  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        <BlockHead label={block.label} title={block.title} text={block.text} />
        <div className="mt-12 rounded-[28px] bg-ink p-3 text-cream shadow-[0_40px_90px_-50px_rgba(43,33,26,0.9)] md:p-6">
          <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
            <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[18px] bg-black sm:aspect-video">
              <div className="cut-frame relative overflow-hidden rounded-[10px]" data-upright={v.ratio === '9:16'}>
                {block.clips.map((c, i) => (
                  <div key={c.url} aria-hidden={i !== shown} className="absolute inset-0" style={{ visibility: i === shown ? 'visible' : 'hidden' }}>
                    <CmsImage image={c} width={1200} height={675} sizes="(min-width: 1024px) 60vw, 100vw" eager={playing} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setPlaying((p) => !p)} className="btn-gold absolute bottom-4 left-4 z-[2] !px-5 !py-3 focus-visible:outline-gold-light md:bottom-6 md:left-6">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}
                </svg>
                {playing ? block.pauseLabel : block.playLabel}
              </button>
            </div>
            <div role="group" aria-label={block.title} className="grid content-center gap-2.5">
              {block.versions.map((x, i) => (
                <button
                  key={x.name}
                  type="button"
                  aria-pressed={version === i}
                  onClick={() => choose(i)}
                  className={`cursor-pointer rounded-[16px] border px-5 py-4 text-left transition-colors focus-visible:outline-gold-light ${version === i ? 'border-gold-light bg-gold-light text-ink' : 'border-cream/25 bg-transparent text-cream hover:border-gold-light'}`}
                >
                  <strong className="block text-[1.05rem] font-heading">{x.name}</strong>
                  <span className={`mt-1 block leading-snug ${version === i ? 'text-ink/85' : 'text-cream/80'}`}>{x.text}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="mb-3 mt-6 px-1 font-bold text-gold-light font-heading">{block.clipsLabel}</p>
          <ul className="m-0 flex h-[72px] list-none gap-1 p-0 md:h-[104px]">
            {block.clips.map((c, i) => {
              const kept = picks.includes(i + 1);
              return (
                <li
                  key={c.url}
                  className="relative min-w-0 overflow-hidden rounded-[8px] transition-all duration-500"
                  style={{ flex: kept ? '1 1 0' : '0.32 1 0', opacity: kept ? 1 : 0.3 }}
                >
                  <CmsImage image={{ ...c, alt: '' }} width={240} height={160} sizes="(min-width: 768px) 12vw, 20vw" className="h-full w-full object-cover" />
                  <span aria-hidden="true" className={`absolute inset-0 rounded-[8px] ${i === shown ? 'border-[4px] border-rec' : kept ? 'border-t-[6px] border-gold-light' : ''}`} />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
