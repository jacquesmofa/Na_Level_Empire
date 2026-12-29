import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { SiteSettings } from '@/content';
import { readGuide, saveGuide } from './session';

// The window and its answers are only downloaded when a visitor opens the guide.
const GuidePanel = lazy(() => import('./GuidePanel'));

/** The gold button in the corner of every page, and the guide it opens. */
export default function GuideLauncher({ settings }: { settings: SiteSettings }) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  /** Opened by the visitor just now (then the guide takes the focus), not kept open from the page before. */
  const [fresh, setFresh] = useState(false);
  const [small, setSmall] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const { ui } = settings;

  useEffect(() => {
    setReady(true);
    // On a wide screen the guide stays open from page to page; on a phone it would hide the page.
    if (readGuide().open && window.matchMedia('(min-width: 768px)').matches) setOpen(true);
    const scrolled = () => setSmall(window.scrollY > 240);
    scrolled();
    window.addEventListener('scroll', scrolled, { passive: true });
    return () => window.removeEventListener('scroll', scrolled);
  }, []);

  const toggle = useCallback((next: boolean) => {
    setOpen(next);
    setFresh(next);
    saveGuide({ open: next });
    if (!next) requestAnimationFrame(() => button.current?.focus());
  }, []);

  if (!ready) return null;
  return (
    <>
      {!open && (
        <button
          ref={button}
          type="button"
          onClick={() => toggle(true)}
          aria-label={ui.guideOpen}
          className={`guide-launcher ${small ? 'is-small' : ''} group fixed bottom-4 right-4 z-30 flex h-14 cursor-pointer items-center gap-3 rounded-full border-0 pl-4 pr-5 text-ink md:bottom-6 md:right-6`}
        >
          <svg viewBox="0 0 32 30" width="30" height="28" aria-hidden="true" className="shrink-0">
            <path d="M5 2h22a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H14l-7 6v-6H5a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4Z" fill="#2B211A" />
            <g fill="#E9BD68" className="guide-bars">
              <rect x="7" y="10" width="2.6" height="5" rx="1.3" />
              <rect x="12" y="7" width="2.6" height="11" rx="1.3" />
              <rect x="17" y="9" width="2.6" height="7" rx="1.3" />
              <rect x="22" y="6" width="2.6" height="13" rx="1.3" />
            </g>
          </svg>
          <span className="label font-heading text-[1.02rem] font-bold">{ui.guideLauncher}</span>
        </button>
      )}
      {open && (
        <Suspense fallback={null}>
          <GuidePanel settings={settings} takeFocus={fresh} onClose={() => toggle(false)} />
        </Suspense>
      )}
    </>
  );
}
