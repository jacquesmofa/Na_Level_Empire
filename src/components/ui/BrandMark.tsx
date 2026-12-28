import { cld, sitePath } from '@/lib/image';

type Props = {
  logo: { url: string; alt: string };
  size?: 'sm' | 'lg';
  full?: boolean;
};

/**
 * NLE's logo. In the menu bar the crest (cut from the logo) stands beside the name, because the full logo's
 * lettering is too fine to read at that size. `full` shows the whole logo (settings → logo), on the dark footer.
 */
export default function BrandMark({ logo, size = 'sm', full = false }: Props) {
  if (full) return <img src={cld(logo.url, { width: 1100 })} alt={logo.alt} width={1100} height={618} loading="lazy" className="h-auto w-[230px]" />;
  const lg = size === 'lg';
  // The name comes from the logo's description (settings → logo), e.g. \"Na Level Empire Media\": \"Na Level\" over \"Empire\".
  const words = logo.alt.replace(/ Media$/, '').split(' ');
  const first = words.slice(0, -1).join(' ');
  const last = words.at(-1);
  return (
    <span className="flex items-center gap-3" role="img" aria-label={logo.alt}>
      <img src={sitePath('/images/brand/nle-crest.webp')} alt="" width={360} height={374} className={lg ? 'h-20 w-auto' : 'h-[52px] w-auto'} />
      <span aria-hidden="true" className={`flex flex-col font-display leading-[0.86] tracking-[0.04em] text-ink ${lg ? 'text-[2.3rem]' : 'text-[1.55rem]'}`}>
        <span>{first}</span>
        <span className="text-gold-ink">{last}</span>
      </span>
    </span>
  );
}
