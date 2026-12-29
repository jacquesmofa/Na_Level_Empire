import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { getPage, type Guide, type Locale, type SectionOf, type SiteSettings } from '@/content';
import Honeypot from '@/components/ui/Honeypot';
import { isBot, submitForm } from '@/lib/forms';
import { EMAIL, PHONE } from '@/lib/guide';
import { fillSubject, SITE_CONFIG } from '@/site.config';
import type { RequestKind } from './session';

/** What the conversation already told us. */
export type Draft = { kind: RequestKind; message: string; occasion: string; services: string[]; asked: string[] };

const box =
  'w-full rounded-[12px] border border-[#A8977C] bg-white px-3.5 py-3 text-[1rem] text-ink outline-none transition-colors placeholder:text-ink/65 focus:border-gold-bronze focus:ring-2 focus:ring-gold/40';

/** A short request inside the guide. It goes by email to the company, like the contact form. */
export default function RequestForm({
  draft,
  locale,
  copy,
  settings,
  onCancel,
  onSent,
}: {
  draft: Draft;
  locale: Locale;
  copy: Guide['request'];
  settings: SiteSettings;
  onCancel: () => void;
  onSent: (text: string) => void;
}) {
  const { kind } = draft;
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [wrong, setWrong] = useState<Record<string, string>>({});
  const { email: companyEmail } = settings.contact;

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    form.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  const services = (getPage(locale, 'contact').sections.find((s) => s.type === 'form') as SectionOf<'form'> | undefined)?.serviceOptions ?? [];
  const occasions = (getPage(locale, 'home').sections.find((s) => s.type === 'coverage') as SectionOf<'coverage'> | undefined)?.occasions ?? [];
  const givenEmail = draft.asked.flatMap((a) => a.match(EMAIL)?.[0] ?? []).pop() ?? '';

  const givenPhone = draft.asked.flatMap((a) => a.match(PHONE)?.[0].trim() ?? []).pop() ?? '';

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const el = e.currentTarget;
    const data = new FormData(el);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    const errors: Record<string, string> = {};
    el.querySelectorAll<HTMLInputElement>('[aria-required="true"]').forEach((f) => {
      if (!value(f.name)) errors[f.name] = copy.requiredText;
    });
    if (value('email') && !new RegExp(`^${EMAIL.source}$`, 'i').test(value('email'))) errors.email = copy.emailText;
    setWrong(errors);
    const first = Object.keys(errors)[0];
    if (first) {
      el.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus('sending');
    const name = value('name');
    const result = await submitForm(
      fillSubject(SITE_CONFIG.forms.subjects.guide[kind], { name }),
      {
        name,
        email: value('email'),
        phone: value('phone'),
        best_time: value('best_time'),
        occasion: value('occasion'),
        date: value('date'),
        place: value('place'),
        services: data.getAll('services').map(String).join(', '),
        message: value('message'),
        // So the team knows what the visitor was looking for, and what the site should answer next time.
        asked_in_the_guide: draft.asked.slice(-10).join(' | ').slice(0, 1500),
        page: window.location.pathname,
        page_language: locale.toUpperCase(),
      },
      { bot: isBot(el) },
    );
    // Only claim success when the form service confirmed it.
    if (result.ok) onSent(copy.success.replace('{name}', name));
    else setStatus('error');
  };

  const field = (name: string, label: string, { required = false, type = 'text', placeholder = '', value = '', complete = 'off', rows = 0 } = {}) => {
    const props = {
      id: `${id}-${name}`,
      name,
      placeholder: placeholder || undefined,
      defaultValue: value,
      'aria-required': required || undefined,
      'aria-invalid': wrong[name] ? true : undefined,
      'aria-describedby': wrong[name] ? `${id}-${name}-error` : undefined,
      className: box,
    };
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={props.id} className="font-semibold">
          {label}
          {!required && <span className="font-normal text-ink/75"> ({copy.optional})</span>}
        </label>
        {rows ? <textarea {...props} rows={rows} maxLength={1500} /> : <input {...props} type={type} autoComplete={complete} maxLength={160} />}
        {wrong[name] && (
          <p id={`${id}-${name}-error`} className="m-0 text-[0.95rem] font-semibold text-[#A8281A]">
            {wrong[name]}
          </p>
        )}
      </div>
    );
  };

  const title = { quote: copy.quoteTitle, question: copy.questionTitle, service: copy.serviceTitle, callback: copy.callbackTitle }[kind];

  return (
    <form
      ref={form}
      data-turn
      noValidate
      onSubmit={submit}
      lang={locale}
      className="guide-answer relative flex flex-col gap-4 rounded-[18px] border border-gold/60 bg-white p-4"
    >
      <Honeypot />
      <h2 tabIndex={-1} className="m-0 font-display text-[1.7rem] font-normal leading-none outline-none">
        {title}
      </h2>
      {kind === 'quote' && (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-occasion`} className="font-semibold">
              {copy.occasion}
            </label>
            <select id={`${id}-occasion`} name="occasion" defaultValue={draft.occasion} className={`${box} cursor-pointer`}>
              <option value="">{copy.occasionPrompt}</option>
              {occasions.map((o) => (
                <option key={o.name}>{o.name}</option>
              ))}
              <option>{copy.other}</option>
            </select>
          </div>
          {field('date', copy.date, { placeholder: copy.datePlaceholder })}
          {field('place', copy.place, { placeholder: copy.placePlaceholder })}
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 p-0 font-semibold">{copy.services}</legend>
            <div className="flex flex-col gap-1">
              {services.map((s) => (
                <label key={s} className="flex cursor-pointer items-center gap-2.5 py-1">
                  <input
                    type="checkbox"
                    name="services"
                    value={s}
                    defaultChecked={draft.services.includes(s)}
                    className="h-5 w-5 shrink-0 cursor-pointer"
                    style={{ accentColor: '#9A6630' }}
                  />
                  {s}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}
      {kind === 'question' && field('message', copy.questionLabel, { required: true, rows: 3, value: draft.message })}
      {kind === 'service' && field('message', copy.serviceLabel, { required: true, rows: 3, value: draft.message })}
      {field('name', copy.name, { required: true, complete: 'name' })}
      {kind === 'callback' ? (
        <>
          {field('phone', copy.phone, { required: true, type: 'tel', complete: 'tel', value: givenPhone })}
          {field('best_time', copy.time, { placeholder: copy.timePlaceholder })}
        </>
      ) : (
        <>
          {field('email', copy.email, { required: true, type: 'email', complete: 'email', value: givenEmail })}
          {field('phone', copy.phone, { type: 'tel', complete: 'tel', value: givenPhone })}
        </>
      )}
      {(kind === 'quote' || kind === 'callback') && field('message', copy.message, { rows: 3, value: draft.message })}
      <p className="m-0 text-[0.95rem] leading-snug text-ink/80">{copy.note.replace('{email}', companyEmail)}</p>
      {status === 'error' && (
        <p role="alert" className="m-0 font-semibold text-[#A8281A]">
          {copy.error.split('{email}')[0]}
          <a href={`mailto:${companyEmail}`} className="break-all text-[#A8281A] underline">
            {companyEmail}
          </a>
          {copy.error.split('{email}')[1]}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={status === 'sending'} className="btn-gold !px-7 !py-3.5 !text-[0.9rem] disabled:opacity-60">
          {status === 'sending' ? copy.sending : copy.send}
        </button>
        <button type="button" onClick={onCancel} className="h-11 cursor-pointer border-0 bg-transparent px-3 font-semibold text-ink underline underline-offset-4">
          {copy.cancel}
        </button>
      </div>
    </form>
  );
}
