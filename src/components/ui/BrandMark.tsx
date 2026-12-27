import { cld } from '@/lib/image';

/** The prototype's logo was a Readdy-hosted file that no longer loads. */
const LOST_LOGO = /readdy-site\.link|readdy\.ai/;

type Props = { logo: { url: string; alt: string }; size?: 'sm' | 'md' | 'lg' };

/**
 * NLEM's logo (settings → logo). If the logo still points at the lost Readdy file, shows the site's "NL" monogram
 * (same as the tab icon) with the name set in the brand fonts, so no broken picture ever appears.
 */
export default function BrandMark({ logo, size = 'md' }: Props) {
  const h = { sm: 'h-10', md: 'h-12', lg: 'h-14' }[size];
  // The name comes from the logo's own description (settings → logo → alt), e.g. "Na Level Empire Media".
  const words = logo.alt.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1] : '';
  const name = last ? words.slice(0, -1).join(' ') : logo.alt;
  if (!LOST_LOGO.test(logo.url)) {
    // The real logo is wide and detailed (crest above the name), so it is shown a little taller than the stand-in.
    const imgH = { sm: 'h-14', md: 'h-20', lg: 'h-28' }[size];
    return <img src={cld(logo.url, { width: 720 })} alt={logo.alt} className={`${imgH} w-auto object-contain`} style={{ maxWidth: '240px' }} />;
  }
  return (
    <span className="flex items-center gap-2.5" role="img" aria-label={logo.alt}>
      <svg viewBox="0 0 64 64" className={`${h} w-auto flex-shrink-0`} aria-hidden="true">
        <rect width="64" height="64" rx="12" fill="#2C2C2E" />
        <rect x="6" y="6" width="52" height="52" rx="8" fill="none" stroke="#C8922A" strokeWidth="2" />
        <path d="M17 46V18h6l11 17V18h5v28h-6L22 29v17z" fill="#C8922A" />
        <path d="M42 18h5v23h8v5H42z" fill="#FDFCF0" />
      </svg>
      <span aria-hidden="true" className="flex flex-col leading-none">
        <span className={`font-display tracking-[0.06em] text-cream ${size === 'lg' ? 'text-[1.7rem]' : 'text-[1.35rem]'}`}>{name}</span>
        <span className="font-heading text-[0.6rem] font-semibold uppercase tracking-[0.42em] text-gold mt-0.5">{last}</span>
      </span>
    </span>
  );
}
