import { useEffect, useId, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { getCustomPages, type SectionOf, type SiteSettings } from '@/content';
import Honeypot from '@/components/ui/Honeypot';
import LocalizedLink from '@/components/ui/LocalizedLink';
import SectionLabel from '@/components/ui/SectionLabel';
import { isBot, submitForm } from '@/lib/forms';
import { useLocale } from '@/lib/locale';
import { fillSubject, SITE_CONFIG, type InquiryTopic } from '@/site.config';

const inputClass =
  'w-full rounded-[12px] border border-linen bg-white px-4 py-3.5 text-[1rem] text-ink outline-none transition-colors placeholder:text-ink/55 focus:border-gold';
const labelClass = 'font-semibold text-ink';

export default function FormBlock({ block, settings }: { block: SectionOf<'form'>; settings: SiteSettings }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [topic, setTopic] = useState<InquiryTopic>(block.topics[0].topic);
  const [services, setServices] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const id = useId();
  const locale = useLocale();
  const { search } = useLocation();
  const f = block.fields;

  // A link like /contact?team=partnerships opens the form with that team chosen. The event planner
  // (CoverageBlock) sends ?occasion=…&need=…: the services arrive ticked and the message started.
  useEffect(() => {
    const q = new URLSearchParams(search);
    const match = block.topics.find((t) => t.topic === q.get('team'));
    if (match) setTopic(match.topic);
    // The service pages link here with ?service=<their address>.
    const from = getCustomPages(locale).find((p) => p.slug === q.get('service'))?.service;
    const needs = from?.needs ?? q.getAll('need');
    if (needs.length) setServices(block.serviceOptions.filter((s) => needs.includes(s)));
    const occasion = from ? from.occasion : q.get('occasion')?.slice(0, 60);
    if (occasion) setMessage((m) => m || `${occasion}\n\n`);
  }, [search, block.topics, block.serviceOptions, locale]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? '').trim();
    const email = text('email');
    const name = `${text('first_name')} ${text('last_name')}`.trim();
    const result = await submitForm(
      // e.g. "[PARTNERSHIPS] New partnership inquiry — Jane Smith" (subjects: src/site.config.ts)
      fillSubject(SITE_CONFIG.forms.subjects.inquiry[topic], {
        name: name || email,
      }),
      {
        team: block.topics.find((t) => t.topic === topic)?.label ?? topic,
        name,
        email,
        organization: text('organization'),
        services: data.getAll('services').map(String).join(', '),
        budget: text('budget'),
        message: text('message'),
        page_language: locale.toUpperCase(),
      },
      { bot: isBot(e.currentTarget) },
    );
    // Only claim success when the form service confirmed it.
    setStatus(result.ok ? 'done' : 'error');
  };

  const field = (name: string, label: string, placeholder: string, type = 'text', required = false) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-${name}`} className={labelClass}>
        {label}
      </label>
      <input id={`${id}-${name}`} name={name} type={type} placeholder={placeholder} required={required} className={inputClass} />
    </div>
  );

  const details = [
    { label: block.panel.locationLabel, val: settings.contact.location },
    {
      label: block.panel.emailLabel,
      val: settings.contact.email,
      href: `mailto:${settings.contact.email}`,
    },
    {
      label: block.panel.phoneLabel,
      val: settings.contact.phone,
      href: `tel:${settings.contact.phone.replace(/[^\d+]/g, '')}`,
    },
    { label: block.panel.hoursLabel, val: settings.contact.hours },
  ].filter((d) => d.val);

  return (
    <div className="wrap grid gap-5 py-14 md:py-20 lg:grid-cols-[1.35fr_0.65fr]">
      {/* Form */}
      <div className="rounded-[28px] bg-sand p-7 md:p-12">
        <SectionLabel className="mb-8">{block.formTitle}</SectionLabel>
        {status === 'done' ? (
          <div className="text-center py-16" role="status">
            <div className="mb-5 font-display text-6xl text-gold-ink">{block.successTitle}</div>
            <p className="text-[1.1rem] leading-relaxed text-ink/75">{block.successText}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="relative flex flex-col gap-4">
            <Honeypot />
            <div className="flex flex-col gap-2">
              <label htmlFor={`${id}-topic`} className={labelClass}>
                {f.topic}
              </label>
              <select id={`${id}-topic`} name="topic" value={topic} onChange={(e) => setTopic(e.target.value as InquiryTopic)} className={`${inputClass} cursor-pointer`}>
                {block.topics.map((t) => (
                  <option key={t.topic} value={t.topic}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {field('first_name', f.firstName, f.firstNamePlaceholder, 'text', true)}
              {field('last_name', f.lastName, f.lastNamePlaceholder, 'text', true)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {field('organization', f.organization, f.organizationPlaceholder)}
              {field('email', f.email, f.emailPlaceholder, 'email', true)}
            </div>
            <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
              <legend className={`${labelClass} mb-2`}>{f.services}</legend>
              <div className="mt-1 grid gap-x-5 gap-y-3 sm:grid-cols-2">
                {block.serviceOptions.map((s) => (
                  <label key={s} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      name="services"
                      value={s}
                      checked={services.includes(s)}
                      onChange={() => setServices((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]))}
                      className="h-5 w-5 shrink-0 cursor-pointer"
                      style={{ accentColor: '#9A6630' }}
                    />
                    <span className="text-ink/80 transition-colors group-hover:text-ink">{s}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col gap-2">
              <label htmlFor={`${id}-budget`} className={labelClass}>
                {f.budget}
              </label>
              <select id={`${id}-budget`} name="budget" className={`${inputClass} cursor-pointer`}>
                <option value="">{f.budgetPlaceholder}</option>
                {block.budgetOptions.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor={`${id}-message`} className={labelClass}>
                {f.message}
              </label>
              <textarea
                id={`${id}-message`}
                name="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={f.messagePlaceholder}
                maxLength={1500}
                rows={6}
                className={`${inputClass} resize-y`}
              />
            </div>
            {status === 'error' && (
              <p role="alert" className="m-0 font-semibold text-rec">
                {block.errorText}{' '}
                <a href={`mailto:${settings.contact.email}`} className="underline">
                  {settings.contact.email}
                </a>
                .
              </p>
            )}
            <button type="submit" disabled={status === 'sending'} className="btn-gold mt-2 self-start disabled:opacity-60">
              {status === 'sending' ? block.sendingLabel : block.submitLabel}
            </button>
          </form>
        )}
      </div>

      {/* Info panel */}
      <aside className="relative isolate flex flex-col justify-between overflow-hidden rounded-[28px] bg-[linear-gradient(150deg,#F0CE86,#DFA746)] p-8 md:p-10 lg:sticky lg:top-28 lg:self-start">
        <h2 className="h-lg !text-[2.9rem]">{block.panel.title}</h2>
        <p className="mb-0 mt-5 leading-[1.7] text-ink/85">{block.panel.text}</p>
        <dl className="mb-0 mt-9 flex flex-col gap-5">
          {details.map((d) => (
            <div key={d.label} className="border-t border-ink/20 pt-4">
              <dt className="text-[0.95rem] text-ink/80">{d.label}</dt>
              <dd className="m-0 mt-1 text-[1.1rem] font-bold">
                {d.href ? (
                  <a href={d.href} className="break-all text-ink no-underline hover:underline">
                    {d.val}
                  </a>
                ) : (
                  d.val
                )}
              </dd>
            </div>
          ))}
          {settings.social.length > 0 && (
            <div className="border-t border-ink/20 pt-4">
              <dt className="text-[0.95rem] text-ink/80">{block.panel.followLabel}</dt>
              <dd className="m-0 mt-3 flex gap-3">
                {settings.social.map((s) => (
                  <LocalizedLink
                    key={s.platform}
                    to={s.url}
                    aria-label={settings.ui.socialNames[s.platform]}
                    className="grid h-11 w-11 place-items-center rounded-full border border-ink/30 text-sm font-bold text-ink no-underline hover:bg-ink hover:text-cream"
                  >
                    {s.label}
                  </LocalizedLink>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </aside>
    </div>
  );
}
