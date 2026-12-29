/**
 * The automatic guide's way of understanding a question. No outside service, no cost, nothing invented:
 * a message is compared with the topics written in src/content/assistant/ and, failing that, with the
 * pages of the site. When neither fits, the guide says so and offers to pass the question on.
 *
 * Plain functions without React, so scripts/guide.test.ts can check them on real questions.
 */
import type { Guide } from '../content/schema.ts';

export type Topic = Guide['topics'][number];
export type PageText = { title: string; link: string; text: string };

const STOPWORDS = new Set(
  (
    'a an and any are as at be been but by can could did do does for from get give go had has have he her him his how i if in into is it its just let like me my need no not of on or our please she should so some tell that the their them then there these they this to too us want was we were what when where which who why will with would you your am im id ill ive dont about looking look find know also more very much many one ' +
    'au aux avec avez avoir avons c ca ce cela ces cette comment d dans de des dites dois donc du elle en est et etes eu faire fait faites font il ils j je l la le les leur lui m ma mais me mes moi mon n ne nos notre nous on ont ou par pas peut peux pour pouvez puis qu quand que quel quelle quelles quels qui quoi s sa se ses si son sont suis sur t te tes toi ton tu un une vos votre vous y etre est ce besoin veux voudrais voulez aimerais svp cherche chercher savoir plus tres'
  ).split(' '),
);
/** Words that show which language a visitor writes in. */
const FRENCH = new Set(
  'au aux avec avez avons ca ce ces cette combien comment des dites du elle est et etes faire faites il je la le les ma mes mon nous ou par pas peut peux pour pouvez puis quand quel quelle quels que qui quoi sont suis sur un une vos votre vous bonjour merci salut voudrais'.split(
    ' ',
  ),
);
const ENGLISH = new Set(
  'a an and any are can could do does for from have how i in is it me my need of please the this to want we what when where which who why will with would you your hello hi thanks'.split(
    ' ',
  ),
);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Brings the forms of a word together: price, prices, pricing. Same rule on both sides, so only consistency matters. */
export function stem(word: string): string {
  let w = word;
  if (w.length <= 3) return w;
  if (w.endsWith('ies')) w = `${w.slice(0, -3)}y`;
  else if (/[^s][sx]$/.test(w)) w = w.slice(0, -1);
  if (w.length > 5) w = w.replace(/(?:ing|ed|er|ez)$/, '');
  w = w.replace(/([b-df-hj-np-tv-z])\1$/, '$1');
  return w.length > 4 ? w.replace(/e$/, '') : w;
}

const words = (text: string) => normalize(text).split(' ').filter(Boolean);
const contentWords = (text: string) =>
  words(text)
    .filter((w) => !STOPWORDS.has(w))
    .map(stem);

/** Typing mistakes: letters missing, added, replaced or swapped, up to `max`. */
function closeEnough(a: string, b: string, max: number): boolean {
  if (a[0] !== b[0] || Math.abs(a.length - b.length) > max) return false;
  const rows: number[][] = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    rows[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, rows[i - 2][j - 2] + 1);
      rows[i][j] = d;
    }
  }
  return rows[a.length][b.length] <= max;
}

type Entry = { topic: Topic; single: Set<string>; phrases: { text: string; words: string[] }[] };
type Index = { entries: Entry[]; spread: Map<string, number> };
const indexes = new WeakMap<Guide, Index>();

function indexOf(guide: Guide): Index {
  const known = indexes.get(guide);
  if (known) return known;
  const spread = new Map<string, number>();
  const entries = guide.topics.map((topic) => {
    const single = new Set<string>();
    const phrases: Entry['phrases'] = [];
    for (const k of topic.keywords) {
      const all = words(k);
      if (all.length === 1) single.add(stem(all[0]));
      else phrases.push({ text: ` ${all.map(stem).join(' ')} `, words: contentWords(k) });
    }
    single.forEach((w) => spread.set(w, (spread.get(w) ?? 0) + 1));
    return { topic, single, phrases };
  });
  const index = { entries, spread };
  indexes.set(guide, index);
  return index;
}

type Hit = { topic: Topic; score: number; used: Set<string> };
/** Said in almost every question here, so they decide only when nothing else does. */
const COMMON = new Set(['service', 'event', 'evenement', 'video', 'film', 'crew', 'team', 'equipe', 'fete', 'party', 'date'].map(stem));
const SMALL_TALK = new Set(['hello', 'thanks']);

/** Every topic a message touches, best first. */
export function matchTopics(message: string, guide: Guide): Hit[] {
  const { entries, spread } = indexOf(guide);
  const line = ` ${words(message).map(stem).join(' ')} `;
  const asked = [...new Set(contentWords(message))];
  // A word nobody listed may be a typing mistake: "weding", "soumision".
  const corrected = asked.map((w) => {
    if (spread.has(w) || w.length < 5) return { w, as: w, worth: 1 };
    const near = [...spread.keys()].find((k) => k.length >= 5 && closeEnough(w, k, w.length >= 8 ? 2 : 1));
    return { w, as: near ?? w, worth: near ? 0.8 : 1 };
  });

  const hits: Hit[] = [];
  for (const { topic, single, phrases } of entries) {
    let score = 0;
    const used = new Set<string>();
    for (const { w, as, worth } of corrected) {
      if (!single.has(as)) continue;
      const n = spread.get(as) ?? 1;
      score += (COMMON.has(as) ? 0.9 : n === 1 ? 2 : n === 2 ? 1.7 : 1.4) * worth;
      used.add(w);
    }
    for (const p of phrases) {
      if (line.includes(p.text)) score += 1.6 + p.words.length * 0.9;
      else if (p.words.length > 1 && p.words.every((w) => asked.includes(w))) score += 0.8 + p.words.length * 0.6;
      else continue;
      p.words.forEach((w) => used.add(w));
    }
    if (!score) continue;
    const title = new Set(contentWords(topic.question));
    score += asked.filter((w) => title.has(w)).length * 0.3;
    hits.push({ topic, score, used });
  }
  // A question about the price, the date or a job comes before its subject.
  const ahead = (h: Hit) => (h.topic.first && h.score >= 1.6 ? 1 : 0);
  hits.sort((a, b) => ahead(b) - ahead(a) || b.score - a.score);
  const real = hits.filter((h) => !SMALL_TALK.has(h.topic.id));
  return real.length ? real : hits;
}

export type Reply =
  | { kind: 'answer'; topics: Topic[]; related: string[] }
  | { kind: 'choose'; topics: Topic[] }
  | { kind: 'pages'; pages: PageText[] }
  /** The visitor left an email address or a number: offer to send it. */
  | { kind: 'leave'; phone: string; email: string }
  | { kind: 'unknown' };

export const EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/i;
export const PHONE = /\+?(?:\d[\s().-]*){10,15}/;

export function reply(message: string, guide: Guide, pages: PageText[]): Reply {
  const email = message.match(EMAIL)?.[0] ?? '';
  const phone = message.match(PHONE)?.[0].trim() ?? '';
  if (email || phone) return { kind: 'leave', phone, email };
  const hits = matchTopics(message, guide);
  const top = hits[0];
  if (top) {
    // Two answers when the message asks two things: "how much for a wedding".
    const rest = hits.slice(1).filter((h) => h.score >= 1.6);
    const second = rest.find((h) => [...h.used].some((w) => !top.used.has(w)));
    const same = rest.filter((h) => h.score >= top.score * 0.97 && [...h.used].every((w) => top.used.has(w)));
    if (!second && same.length && !top.topic.first) return { kind: 'choose', topics: [top, ...same].slice(0, 3).map((h) => h.topic) };
    const topics = second ? [top.topic, second.topic] : [top.topic];
    const shown = new Set(topics.map((t) => t.id));
    const related = [...new Set(topics.flatMap((t) => t.related))].filter((id) => !shown.has(id)).slice(0, 3);
    return { kind: 'answer', topics, related };
  }
  const found = searchPages(message, pages);
  return found.length ? { kind: 'pages', pages: found } : { kind: 'unknown' };
}

/** Pages that really talk about the question: most of its words, one of them not found everywhere. */
export function searchPages(message: string, pages: PageText[]): PageText[] {
  const asked = [...new Set(contentWords(message))].filter((w) => w.length >= 4);
  if (!asked.length) return [];
  const texts = pages.map((p) => new Set(words(`${p.title} ${p.text}`).map(stem)));
  const count = (w: string) => texts.filter((t) => t.has(w)).length;
  const rare = new Set(asked.filter((w) => count(w) > 0 && count(w) <= Math.max(1, pages.length * 0.4)));
  return pages
    .map((page, i) => ({
      page,
      found: asked.filter((w) => texts[i].has(w)).length,
      special: [...rare].filter((w) => texts[i].has(w)).length,
    }))
    .filter((r) => r.special > 0 && r.found >= asked.length * 0.6)
    .sort((a, b) => b.special - a.special || b.found - a.found)
    .slice(0, 3)
    .map((r) => r.page);
}

/** The language of a message; the page's own when the words do not tell. */
export function languageOf<L extends string>(message: string, guides: Record<L, Guide>, current: L): L {
  const list = words(message);
  const strength = (locale: L) => {
    const markers = locale === 'fr' ? FRENCH : ENGLISH;
    const { spread } = indexOf(guides[locale]);
    return list.filter((w) => markers.has(w)).length + list.filter((w) => !STOPWORDS.has(w) && spread.has(stem(w))).length;
  };
  return (Object.keys(guides) as L[]).reduce((best, l) => (strength(l) > strength(best) ? l : best), current);
}
