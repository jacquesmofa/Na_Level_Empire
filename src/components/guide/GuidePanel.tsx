import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { getCustomPages, getPage, getSettings, type Guide, type Locale, type SiteSettings } from '@/content';
import { PAGE_PATHS, type PageId } from '@/content/constants';
import { Link } from 'react-router-dom';
import Waveform from '@/components/ui/Waveform';
import { languageOf, reply, type PageText } from '@/lib/guide';
import { localizePath, useLocale } from '@/lib/locale';
import RequestForm, { type Draft } from './RequestForm';
import { readGuide, saveGuide, type Message, type RequestKind } from './session';

const files = import.meta.glob<Guide>('../../content/assistant/*/guide.json', { eager: true, import: 'default' });
const guides = Object.fromEntries(Object.entries(files).map(([path, g]) => [path.split('/').at(-2), g])) as Record<Locale, Guide>;

/** Words of a page, for questions no topic covers. Links, file names and settings are left out. */
function pageTexts(locale: Locale): PageText[] {
  const collect = (v: unknown, key = ''): string[] => {
    if (typeof v === 'string') return /^(?:url|link|type|icon|topic|platform|video|src|background|layout)$/.test(key) ? [] : [v];
    if (Array.isArray(v)) return v.flatMap((x) => collect(x, key));
    return v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => collect(x, k)) : [];
  };
  const { nav, footer } = getSettings(locale);
  const labels = new Map<string, string>();
  for (const l of collectLinks([footer, nav])) labels.set(l.link, l.label);
  const pages = (Object.entries(PAGE_PATHS) as [Exclude<PageId, 'not-found'>, string][])
    .filter(([id]) => id !== 'home' && id !== 'contact')
    .map(([id, link]) => {
      const { seo, sections } = getPage(locale, id);
      return { title: labels.get(link) ?? seo.title.split('|')[0].trim(), link, text: collect(sections).join(' ') };
    });
  return [...pages, ...getCustomPages(locale).map((p) => ({ title: p.title, link: `/${p.slug}`, text: collect(p.sections).join(' ') }))];
}

function collectLinks(v: unknown): { label: string; link: string }[] {
  if (Array.isArray(v)) return v.flatMap(collectLinks);
  if (!v || typeof v !== 'object') return [];
  const o = v as Record<string, unknown>;
  const own = typeof o.label === 'string' && typeof o.link === 'string' ? [{ label: o.label, link: o.link }] : [];
  return [...own, ...Object.values(o).flatMap(collectLinks)];
}

const chip =
  'cursor-pointer rounded-full border border-gold/60 bg-white px-4 py-2.5 text-left text-[0.98rem] font-medium leading-snug text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream';

export default function GuidePanel({ settings, takeFocus, onClose }: { settings: SiteSettings; takeFocus: boolean; onClose: () => void }) {
  const locale = useLocale();
  const guide = guides[locale];
  const welcome = useCallback((): Message => ({ from: 'guide', locale, text: guides[locale].welcome, links: [], next: guides[locale].starters, about: '' }), [locale]);
  const [messages, setMessages] = useState<Message[]>(() => {
    const kept = readGuide().messages;
    return kept.length > 1 ? kept : [welcome()];
  });
  const [draft, setDraft] = useState<(Draft & { locale: Locale }) | null>(null);
  const [text, setText] = useState('');
  const [thinking, setThinking] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  const pages = useMemo(() => ({ en: pageTexts('en'), fr: pageTexts('fr') }), []);

  useEffect(() => saveGuide({ messages: messages.slice(-40) }), [messages]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Phones: the guide fills the screen, above the keyboard, and the page behind it rests.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const phone = window.matchMedia('(max-width: 767px)');
    // Kept from here: when the guide closes, it has already left the page.
    const frame = el.parentElement;
    const others = () => [...(frame?.children ?? [])].filter((c) => c !== el);
    const fit = () => {
      const view = window.visualViewport;
      el.style.setProperty('--guide-height', phone.matches && view ? `${view.height}px` : '');
      el.style.setProperty('--guide-top', phone.matches && view ? `${view.offsetTop}px` : '');
    };
    const rest = () => {
      document.documentElement.style.overflow = phone.matches ? 'hidden' : '';
      others().forEach((c) => c.toggleAttribute('inert', phone.matches));
      fit();
    };
    rest();
    phone.addEventListener('change', rest);
    window.visualViewport?.addEventListener('resize', fit);
    window.visualViewport?.addEventListener('scroll', fit);
    return () => {
      phone.removeEventListener('change', rest);
      window.visualViewport?.removeEventListener('resize', fit);
      window.visualViewport?.removeEventListener('scroll', fit);
      document.documentElement.style.overflow = '';
      others().forEach((c) => c.removeAttribute('inert'));
    };
  }, []);

  useEffect(() => {
    if (!takeFocus) return;
    // On a phone, focusing the question box would raise the keyboard over the suggestions.
    if (window.matchMedia('(min-width: 768px)').matches) input.current?.focus();
    else panel.current?.focus();
  }, [takeFocus]);

  // On a phone, following a link closes the guide so that the page is visible.
  const followed = () => {
    if (window.matchMedia('(max-width: 767px)').matches) onClose();
  };

  // Shows the start of the newest exchange, not the end of a long answer.
  useEffect(() => {
    const box = log.current;
    if (!box || messages.length < 2) return;
    const marks = box.querySelectorAll<HTMLElement>('[data-turn]');
    const last = marks[marks.length - 1];
    if (last) box.scrollTo({ top: last.offsetTop - 14, behavior: 'smooth' });
  }, [messages, draft, thinking]);

  const answer = (question: string, said: Message[]) => {
    const lang = languageOf(question, guides, locale);
    const g = guides[lang];
    const r = reply(question, g, pages[lang]);
    const base = { from: 'guide' as const, locale: lang, about: question, links: [], next: [] as string[] };
    let message: Message;
    if (r.kind === 'answer') {
      message = {
        ...base,
        // Two answers in one: only the first may start with "Yes."
        text: r.topics.map((t, i) => (i ? t.answer.replace(/^(?:Yes|Oui)[.,:] (.)/, (_: string, c: string) => c.toUpperCase()) : t.answer)).join('\n\n'),
        links: r.topics.flatMap((t) => t.links).filter((l, i, all) => all.findIndex((x) => x.link === l.link) === i),
        next: r.related,
        opens: r.topics.find((t) => t.opens)?.opens,
        about: ['hello', 'thanks'].includes(r.topics[0].id) ? '' : question,
      };
    } else if (r.kind === 'choose') message = { ...base, text: g.unsureText, next: r.topics.map((t) => t.id) };
    else if (r.kind === 'pages') message = { ...base, text: g.foundText, links: r.pages.map((p) => ({ label: p.title, link: p.link })), opens: 'question' };
    else if (r.kind === 'leave') message = { ...base, text: g.leaveText, opens: r.phone && !r.email ? 'callback' : 'question' };
    else message = { ...base, text: g.notFoundText, opens: 'service' };
    setMessages([...said, message]);
    setThinking(false);
  };

  const ask = (question: string) => {
    const q = question.trim().slice(0, 500);
    if (!q || thinking) return;
    const said: Message[] = [...messages, { from: 'visitor', text: q }];
    setDraft(null);
    setText('');
    setMessages(said);
    setThinking(true);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = window.setTimeout(() => answer(q, said), calm ? 60 : 520);
  };

  /** Opens a request with what the conversation already said: occasion, services, the question itself. */
  const openRequest = (kind: RequestKind, about: string, lang: Locale) => {
    const g = guides[lang];
    const said = messages.flatMap((m) => (m.from === 'visitor' ? [m.text] : []));
    const topics = said.flatMap((s) => {
      const r = reply(s, g, []);
      return r.kind === 'answer' ? r.topics : [];
    });
    // A number or an address typed in the chat goes in its own box; the message is what was asked before it.
    const isContact = (s: string) => reply(s, g, []).kind === 'leave';
    const subject = isContact(about) ? (said.filter((s) => !isContact(s)).pop() ?? '') : about;
    setDraft({
      locale: lang,
      kind,
      message: kind === 'question' || kind === 'service' || kind === 'callback' ? subject : '',
      occasion: topics.flatMap((t) => t.occasion ?? []).pop() ?? '',
      services: [...new Set(topics.flatMap((t) => (t.service ? [t.service] : [])))],
      asked: said,
    });
  };

  const restart = () => {
    window.clearTimeout(timer.current);
    setThinking(false);
    setDraft(null);
    setMessages([welcome()]);
    input.current?.focus();
  };

  const topicChips = (ids: string[], lang: Locale) => (
    <div className="flex flex-wrap gap-2">
      {ids.map((id) => {
        const t = guides[lang].topics.find((x) => x.id === id);
        return (
          t && (
            <button key={id} type="button" className={chip} onClick={() => ask(t.question)}>
              {t.question}
            </button>
          )
        );
      })}
    </div>
  );

  const lastGuide = messages.map((m) => m.from).lastIndexOf('guide');

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={guide.name}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      className="guide-panel fixed inset-x-0 z-[60] flex flex-col overflow-hidden bg-paper text-ink outline-none md:inset-x-auto md:bottom-6 md:right-6 md:z-30 md:w-[420px] md:rounded-[24px]"
    >
      <header className="relative shrink-0 bg-[linear-gradient(120deg,#F0CE86,#DFA746)] px-5 pb-3 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="m-0 font-display text-[1.75rem] leading-none">{guide.name}</p>
            <p className="m-0 mt-1.5 text-[0.95rem] text-ink/85">{guide.status}</p>
          </div>
          <div className="-mr-1.5 flex items-center gap-1">
            {messages.length > 1 && (
              <button
                type="button"
                onClick={restart}
                className="h-11 cursor-pointer whitespace-nowrap rounded-full border-0 bg-transparent px-2 text-[0.95rem] font-semibold text-ink underline underline-offset-4 hover:bg-ink/10"
              >
                {guide.restartLabel}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={guide.closeLabel}
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-ink/10 text-ink hover:bg-ink hover:text-cream"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
        <Waveform className="mt-2 h-6" color="#2B211A" soft="#B98122" />
      </header>

      <div ref={log} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5" tabIndex={0} role="log" aria-label={guide.name}>
        <div className="flex flex-col gap-4">
          {messages.map((m, i) =>
            m.from === 'visitor' ? (
              <p
                key={i}
                data-turn
                className="m-0 max-w-[85%] self-end whitespace-pre-line break-words rounded-[18px] rounded-br-[4px] bg-ink px-4 py-2.5 text-[1.02rem] leading-snug text-cream"
              >
                {m.text}
              </p>
            ) : (
              <div key={i} data-turn={m.about ? undefined : true} lang={m.locale === locale ? undefined : m.locale} className="guide-answer flex flex-col gap-3">
                <p className="m-0 max-w-[94%] whitespace-pre-line rounded-[18px] rounded-bl-[4px] bg-sand px-4 py-3 text-[1.02rem] leading-[1.55]">
                  <WithContact text={m.text} settings={settings} />
                </p>
                {m.links.length > 0 && (
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {m.links.map((l) => (
                      <li key={l.link + l.label}>
                        <Link
                          to={localizePath(l.link, m.locale)}
                          onClick={followed}
                          className="group flex items-center justify-between gap-3 rounded-[14px] border border-linen bg-white px-4 py-3 font-heading font-bold text-ink no-underline transition-colors hover:border-gold"
                        >
                          {l.label}
                          <svg
                            viewBox="0 0 24 24"
                            width="20"
                            height="20"
                            aria-hidden="true"
                            fill="none"
                            stroke="#9A6630"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="shrink-0 transition-transform group-hover:translate-x-1"
                          >
                            <path d="M4 12h15M13 6l6 6-6 6" />
                          </svg>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {i === lastGuide && !thinking && !draft && (
                  <>
                    {m.opens && (
                      <button type="button" onClick={() => openRequest(m.opens!, m.about, m.locale)} className="btn-gold self-start !px-6 !py-3.5 !text-[0.9rem]">
                        {guides[m.locale].formLabels[m.opens]}
                      </button>
                    )}
                    {m.next.length > 0 && (
                      <div>
                        {m.about && <p className="mb-2 mt-1 text-[0.95rem] text-ink/75">{guides[m.locale].related}</p>}
                        {topicChips(m.next, m.locale)}
                      </div>
                    )}
                    {m.about && m.opens !== 'question' && m.opens !== 'service' && (
                      <button
                        type="button"
                        onClick={() => openRequest('question', m.about, m.locale)}
                        className="cursor-pointer self-start border-0 bg-transparent px-0 py-1.5 text-[0.95rem] text-ink/80 underline underline-offset-4 hover:text-ink"
                      >
                        {guides[m.locale].missedLabel}
                      </button>
                    )}
                  </>
                )}
              </div>
            ),
          )}
          {thinking && (
            <p className="m-0 flex w-fit items-center gap-1.5 rounded-[18px] rounded-bl-[4px] bg-sand px-5 py-4">
              <span className="sr-only">{guide.thinking}</span>
              {[0, 1, 2, 3].map((n) => (
                <span key={n} aria-hidden="true" className="guide-bar" style={{ animationDelay: `${n * 0.12}s` }} />
              ))}
            </p>
          )}
          {draft && (
            <RequestForm
              key={draft.kind}
              draft={draft}
              locale={draft.locale}
              copy={guides[draft.locale].request}
              settings={settings}
              onCancel={() => {
                setDraft(null);
                input.current?.focus();
              }}
              onSent={(sentText) => {
                setDraft(null);
                setMessages((all) => [...all, { from: 'guide', locale: draft.locale, text: sentText, links: [], next: ['films', 'gallery'], about: '' }]);
                panel.current?.focus();
              }}
            />
          )}
        </div>
      </div>

      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          ask(text);
        }}
        className="flex shrink-0 gap-2 border-t border-linen bg-paper p-3"
      >
        <input
          ref={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label={guide.inputPlaceholder}
          placeholder={guide.inputPlaceholder}
          maxLength={500}
          enterKeyHint="send"
          autoComplete="off"
          className="h-12 min-w-0 flex-1 rounded-full border border-linen bg-white px-5 text-[1rem] text-ink outline-none placeholder:text-ink/65 focus:border-gold-bronze"
        />
        <button
          type="submit"
          aria-label={guide.sendLabel}
          className="grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-ink text-gold-light transition-colors hover:bg-umber"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
            <path d="M3.4 20.4 21.5 12 3.4 3.6 3 10l11 2-11 2z" />
          </svg>
        </button>
      </form>
    </div>
  );
}

/** Puts the company's email and phone in an answer, as links. */
function WithContact({ text, settings }: { text: string; settings: SiteSettings }): ReactNode {
  const { email, phone } = settings.contact;
  return text.split(/(\{email\}|\{phone\})/).map((part, i) => {
    const link = 'font-semibold text-ink underline underline-offset-4';
    if (part === '{email}')
      return (
        <a key={i} href={`mailto:${email}`} className={`${link} break-all`}>
          {email}
        </a>
      );
    if (part === '{phone}')
      return (
        <a key={i} href={`tel:${phone.replace(/[^\d+]/g, '')}`} className={`${link} whitespace-nowrap`}>
          {phone}
        </a>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });
}
