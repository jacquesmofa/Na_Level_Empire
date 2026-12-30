import type { SiteSettings } from '@/content';
import LocalizedLink from '@/components/ui/LocalizedLink';
import NewsletterForm from '@/components/ui/NewsletterForm';
import BrandMark from '@/components/ui/BrandMark';

const LINK = 'text-cream/80 no-underline transition-colors duration-200 hover:text-gold-light';

export default function Footer({ settings, extraLinks = [] }: { settings: SiteSettings; extraLinks?: { label: string; link: string }[] }) {
  const { footer } = settings;
  const title = 'mb-5 text-[1.05rem] font-bold text-gold-light font-heading';

  return (
    <footer className="mt-12 bg-bark text-cream">
      <div aria-hidden="true" className="metal h-1.5 w-full" />
      {/* Newsletter (every page); sign-ups go to the forms inbox */}
      <div className="wrap grid items-center gap-8 border-b border-cream/15 py-14 lg:grid-cols-[1fr_minmax(0,540px)]">
        <div>
          <h2 className="m-0 font-display text-[2.6rem] leading-none">{footer.newsletter.title}</h2>
          <p className="mb-0 mt-3 max-w-md text-cream/80">{footer.newsletter.text}</p>
        </div>
        <NewsletterForm texts={footer.newsletter} layout="inline" />
      </div>

      <div className="wrap grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.7fr_1fr_1fr]">
        <div>
          <LocalizedLink to="/" className="inline-block no-underline">
            <BrandMark logo={settings.logo} full />
          </LocalizedLink>
          <p className="mb-0 mt-6 max-w-xs leading-relaxed text-cream/80">{settings.blurb}</p>
          {settings.social.length > 0 && (
            <div className="mt-6 flex gap-3">
              {settings.social.map((s) => (
                <LocalizedLink
                  key={s.platform}
                  to={s.url}
                  aria-label={settings.ui.socialNames[s.platform]}
                  className="grid h-11 w-11 place-items-center rounded-full border border-cream/30 text-sm font-bold text-cream no-underline transition-colors hover:border-gold-light hover:text-gold-light"
                >
                  {s.label}
                </LocalizedLink>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className={title}>{footer.pagesTitle}</h3>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {[...footer.links, ...extraLinks].map((p) => (
              <li key={p.link}>
                <LocalizedLink to={p.link} className={LINK}>
                  {p.label}
                </LocalizedLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={title}>{footer.servicesTitle}</h3>
          <ul className="m-0 flex list-none flex-col gap-3 p-0 text-cream/80">
            {footer.services.map((s) => (
              <li key={s.label}>
                {s.link ? (
                  <LocalizedLink to={s.link} className={LINK}>
                    {s.label}
                  </LocalizedLink>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={title}>{footer.legalTitle}</h3>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {footer.legal.length === 0 ? (
              // No legal pages yet: this column shows how to reach the company.
              <>
                <li className="text-cream/80">{settings.contact.location}</li>
                <li>
                  <a href={`mailto:${settings.contact.email}`} className={`${LINK} break-all`}>
                    {settings.contact.email}
                  </a>
                </li>
                <li>
                  <a href={`tel:${settings.contact.phone.replace(/[^\d+]/g, '')}`} className={LINK}>
                    {settings.contact.phone}
                  </a>
                </li>
              </>
            ) : (
              footer.legal.map((l) => (
                <li key={l.label} className="text-cream/80">
                  {l.link ? (
                    <LocalizedLink to={l.link} className={LINK}>
                      {l.label}
                    </LocalizedLink>
                  ) : (
                    l.label
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/15">
        <div className="wrap flex flex-col justify-between gap-2 pb-24 pt-6 text-[0.92rem] text-cream/75 sm:flex-row md:pb-6 md:pr-52">
          <p className="m-0">
            <span suppressHydrationWarning>&copy; {new Date().getFullYear()}</span> {footer.copyrightName}
            {footer.copyrightSuffix}
          </p>
          <p className="m-0">
            {footer.closingPrefix} <span className="font-semibold text-gold-light">{footer.closingHighlight}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
