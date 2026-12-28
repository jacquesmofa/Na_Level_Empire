import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { SiteSettings } from '@/content';
import { LOCALES } from '@/content';
import { localizePath, switchLocalePath, useLocale } from '@/lib/locale';
import LocalizedLink from '@/components/ui/LocalizedLink';
import BrandMark from '@/components/ui/BrandMark';

export default function Navbar({ settings, nav }: { settings: SiteSettings; nav: { label: string; link: string }[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const locale = useLocale();
  const otherLocale = LOCALES.find((l) => l !== locale) ?? locale;
  const switchTo = switchLocalePath(location.pathname, locale, otherLocale);
  const isActive = (path: string) => location.pathname === localizePath(path, locale);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [location.pathname]);

  const switchLink = (className: string) => (
    <Link to={switchTo} hrefLang={otherLocale} lang={otherLocale} aria-label={settings.ui.switchToAria} className={className}>
      {settings.ui.switchToLabel}
    </Link>
  );

  return (
    <>
      <nav
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || menuOpen
            ? 'border-b border-linen bg-paper/95 shadow-[0_10px_40px_-24px_rgba(90,56,22,0.5)] backdrop-blur-xl'
            : 'border-b border-transparent bg-paper/60 backdrop-blur-sm'
        }`}
      >
        <div className="wrap flex h-[84px] items-center justify-between gap-6">
          <Link to={localizePath('/', locale)} className="shrink-0 no-underline">
            <BrandMark logo={settings.logo} />
          </Link>

          <ul className="m-0 hidden list-none items-center gap-1 p-0 lg:flex">
            {nav.map((link) => (
              <li key={link.link}>
                <LocalizedLink
                  to={link.link}
                  aria-current={isActive(link.link) ? 'page' : undefined}
                  className={`group/n relative block px-3.5 py-3 text-[0.95rem] font-semibold no-underline transition-colors ${isActive(link.link) ? 'text-ink' : 'text-ink/75 hover:text-ink'}`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`metal absolute inset-x-3.5 bottom-1.5 h-[3px] origin-left rounded-full transition-transform duration-300 ${isActive(link.link) ? 'scale-x-100' : 'scale-x-0 group-hover/n:scale-x-100'}`}
                  />
                </LocalizedLink>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-4 lg:flex">
            {switchLink('rounded-full border border-linen px-3.5 py-2 text-[0.85rem] font-bold text-ink no-underline transition-colors hover:border-gold')}
            <LocalizedLink to={settings.navCta.link} className="btn-gold !px-6 !py-3.5">
              {settings.navCta.label}
            </LocalizedLink>
          </div>

          <button
            type="button"
            className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-linen bg-white lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={settings.ui.menuToggleAria}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="flex flex-col gap-[5px]" aria-hidden="true">
              <span className={`block h-0.5 w-5 bg-ink transition-transform duration-300 ${menuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
              <span className={`block h-0.5 w-5 bg-ink transition-opacity duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
              <span className={`block h-0.5 w-5 bg-ink transition-transform duration-300 ${menuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </nav>

      {/* Phone menu: inert while closed, so its links can't be reached by keyboard or screen readers */}
      <div
        id="mobile-menu"
        inert={!menuOpen}
        className={`fixed inset-x-0 bottom-0 top-[84px] z-40 overflow-y-auto bg-paper transition-all duration-300 lg:hidden ${menuOpen ? 'opacity-100' : 'pointer-events-none -translate-y-3 opacity-0'}`}
      >
        <div className="wrap flex min-h-full flex-col justify-between gap-8 py-8">
          <ul className="m-0 list-none p-0">
            {nav.map((link) => (
              <li key={link.link} className="border-b border-linen">
                <LocalizedLink
                  to={link.link}
                  aria-current={isActive(link.link) ? 'page' : undefined}
                  className={`block py-3 font-display text-[2.7rem] leading-none no-underline ${isActive(link.link) ? 'text-gold-ink' : 'text-ink'}`}
                >
                  {link.label}
                </LocalizedLink>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <LocalizedLink to={settings.navCta.link} className="btn-gold flex-1">
              {settings.navCta.label}
            </LocalizedLink>
            {switchLink('rounded-full border border-linen bg-white px-5 py-3.5 font-bold text-ink no-underline')}
          </div>
        </div>
      </div>
    </>
  );
}
