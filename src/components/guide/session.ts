import type { Locale } from '@/content';

export type RequestKind = 'quote' | 'question' | 'service' | 'callback';
export type Message =
  | { from: 'visitor'; text: string }
  | {
      from: 'guide';
      locale: Locale;
      text: string;
      links: { label: string; link: string }[];
      /** Topic ids offered as next questions. */
      next: string[];
      /** Request form offered under the answer. */
      opens?: RequestKind;
      /** The question this answers; empty for a welcome or a confirmation. */
      about: string;
    };

export type GuideSession = { open: boolean; messages: Message[] };

const KEY = 'nle-guide';
let memory: GuideSession = { open: false, messages: [] };

/** The conversation, kept in this browser tab only and forgotten when the tab closes. */
export function readGuide(): GuideSession {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as GuideSession | null;
    if (stored && Array.isArray(stored.messages)) memory = stored;
  } catch {
    // Storage switched off: the conversation still lasts until the page is reloaded.
  }
  return memory;
}

export function saveGuide(change: Partial<GuideSession>) {
  memory = { ...memory, ...change };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // See above.
  }
}
