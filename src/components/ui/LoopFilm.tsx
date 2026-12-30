import { useEffect, useRef, useState } from 'react';
import { sitePath } from '@/lib/image';

type Props = {
  video: string;
  /** What the film shows, for people using a screen reader. */
  alt: string;
  playLabel: string;
  pauseLabel: string;
  poster?: string;
  /** Lies over a photo and appears once it plays, so the photo is what loads first. */
  overPhoto?: boolean;
  className?: string;
};

/**
 * A short silent film that loops while it is on screen. It never starts by itself for visitors who ask for
 * less motion or save their data, and there is always a button to stop it.
 */
export default function LoopFilm({ video, alt, playLabel, pauseLabel, poster, overPhoto = false, className = '' }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const stopped = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) stopped.current = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!stopped.current) void v.play().catch(() => undefined);
      },
      { threshold: 0.2 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    stopped.current = !v.paused;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };

  return (
    <>
      <video
        ref={ref}
        src={sitePath(video)}
        poster={poster ? sitePath(poster) : undefined}
        muted
        loop
        playsInline
        preload="none"
        aria-label={alt}
        onPlaying={() => {
          setPlaying(true);
          setStarted(true);
        }}
        onPause={() => setPlaying(false)}
        className={`${className} ${overPhoto ? `transition-opacity duration-1000 ${started ? 'opacity-100' : 'opacity-0'}` : ''}`}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? pauseLabel : playLabel}
        className="absolute bottom-4 left-4 z-[5] grid h-12 w-12 cursor-pointer place-items-center rounded-full border-0 bg-ink/85 text-cream transition-colors hover:bg-gold-light hover:text-ink focus-visible:outline-gold-light"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}
        </svg>
      </button>
    </>
  );
}
