import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { languageOf, reply, type PageText } from '../src/lib/guide.ts';
import type { Guide } from '../src/content/schema.ts';

const read = (p: string) => JSON.parse(readFileSync(resolve(import.meta.dirname, '../src/content', p), 'utf8'));
const guides: Record<'en' | 'fr', Guide> = { en: read('assistant/en/guide.json'), fr: read('assistant/fr/guide.json') };
const PAGES: PageText[] = [
  { title: 'Careers', link: '/careers', text: 'crews trainees mentors barriers' },
  { title: 'Gallery', link: '/gallery', text: 'albums weddings carnival Ethiopian Style Downtown' },
  { title: 'Contact', link: '/contact', text: 'write to us' },
];

/** What visitors ask, and the topic that must answer (first, or second of two). */
const ASKED: Record<'en' | 'fr', [string, string][]> = {
  en: [
    ['what do you do?', 'services'],
    ['What services do you offer', 'services'],
    ['how much does it cost to film a wedding', 'price'],
    ['how much does it cost to film a wedding', 'weddings'],
    ['How much for a wedding with live stream?', 'price'],
    ['i need someone to film my graduation party', 'birthdays'],
    ['Can you film and edit a documentary about my grandmother?', 'filmproject'],
    ['do you have wireless microphones for a church event?', 'sound'],
    ['Do you deliver a USB key with the footage', 'delivery'],
    ['my wedding is in Calgary, can you come?', 'travel'],
    ['my wedding is in Calgary, can you come?', 'weddings'],
    ['Do you offer payment plans', 'payment'],
    ['can I speak to someone about a job', 'careers'],
    ['how can i support your social impact work', 'impact'],
    ['subtitles in french', 'editing'],
    ['do you make tv commercials', 'promo'],
    ['how big is your crew', 'about'],
    ['what is your instagram', 'social'],
    ['can I be an actor in your film', 'careers'],
    ['do you work on sundays', 'hours'],
    ['can you make a drone video of my house', 'other'],
    ['do you cover eveents in the US ?', 'abroad'],
    ['i want a coverage in the US', 'abroad'],
    ['do you work in Cameroon', 'abroad'],
    ['prices', 'price'],
    ['whats your rate', 'price'],
    ['I need a quote for a birthday party', 'quote'],
    ['can I book you for June', 'quote'],
    ['do you require a deposit?', 'payment'],
    ['are you available on March 14?', 'availability'],
    ['weding video', 'weddings'],
    ['do you do nikah ceremonies', 'weddings'],
    ['We are organizing a conference in Ottawa', 'conferences'],
    ['do you travel to Montreal', 'travel'],
    ['live stream my church service', 'streaming'],
    ['can you broadcast on zoom', 'streaming'],
    ['do you have a sound system and mics', 'sound'],
    ['stage lighting', 'sound'],
    ['can i rent a camera', 'rental'],
    ['equipment rental', 'rental'],
    ['do you take pictures', 'photos'],
    ['I need a photographer', 'photos'],
    ['can you edit my own footage', 'editing'],
    ['color grading', 'editing'],
    ['help with my YouTube channel', 'content'],
    ['TikTok videos for my business', 'content'],
    ['podcast', 'content'],
    ['do you use artificial intelligence', 'ai'],
    ['training video for my company', 'promo'],
    ['do you provide catering and decor', 'management'],
    ['I want to make a movie', 'filmproject'],
    ['I have a screenplay', 'filmproject'],
    ['where can I watch Bad Angel', 'films'],
    ['what awards have you won', 'awards'],
    ['who is Elvis Tanwie', 'founder'],
    ['are you hiring', 'careers'],
    ['I want to learn, do you take interns?', 'careers'],
    ['volunteer', 'careers'],
    ['become a sponsor', 'partners'],
    ['where are you located', 'location'],
    ['whats your address', 'location'],
    ['phone number', 'contact'],
    ['email?', 'contact'],
    ['I want to talk to a real person', 'person'],
    ['please call me back', 'person'],
    ['opening hours', 'hours'],
    ['do you speak french', 'languages'],
    ['are you on facebook', 'social'],
    ['when will I receive my files', 'delivery'],
    ['how does it work', 'process'],
    ['soccer tournament', 'sports'],
    ['fundraising gala', 'galas'],
    ['carnival parade', 'festivals'],
    ['show me examples of your previous work', 'gallery'],
    ['are you a robot', 'bot'],
    ['what happens to my personal information', 'privacy'],
    ['hello', 'hello'],
    ['thank you', 'thanks'],
    ['I have a special request', 'other'],
  ],
  fr: [
    ['que faites-vous?', 'services'],
    ['Combien ça coûte pour un mariage?', 'price'],
    ['Combien ça coûte pour un mariage?', 'weddings'],
    ['vos tarifs', 'price'],
    ['travaillez-vous aux États-Unis', 'abroad'],
    ['c’est combien pour filmer un baptême de 60 personnes', 'price'],
    ['c’est combien pour filmer un baptême de 60 personnes', 'birthdays'],
    ['je veux faire un film sur mon village', 'filmproject'],
    ['avez-vous des micros sans fil pour une église', 'sound'],
    ['faites-vous des vidéos pour les entreprises', 'promo'],
    ['proposez-vous des stages', 'careers'],
    ['je voudrais une soumission', 'quote'],
    ['demande de devis', 'quote'],
    ['êtes-vous disponibles le 14 mars', 'availability'],
    ['filmez-vous les mariages', 'weddings'],
    ['mariage traditionnel et dot', 'weddings'],
    ['anniversaire de ma mère', 'birthdays'],
    ['diffusion en direct', 'streaming'],
    ['louer du matériel', 'rental'],
    ['location d’équipement', 'rental'],
    ['cherche photographe', 'photos'],
    ['sonorisation pour un concert', 'sound'],
    ['montage vidéo', 'editing'],
    ['créer du contenu pour ma chaîne YouTube', 'content'],
    ['gérer mon événement au complet', 'management'],
    ['où sont vos bureaux? quelle adresse', 'location'],
    ['numéro de téléphone', 'contact'],
    ['rappelez-moi', 'person'],
    ['parler à une vraie personne', 'person'],
    ['travaillez-vous à Ottawa', 'travel'],
    ['je cherche un emploi', 'careers'],
    ['devenir partenaire', 'partners'],
    ['qui est le fondateur', 'founder'],
    ['bande-annonce de Two Ways', 'films'],
    ['faut-il payer un acompte', 'payment'],
    ['quand vais-je recevoir mes fichiers', 'delivery'],
    ['êtes-vous un robot', 'bot'],
    ['bonjour', 'hello'],
    ['merci beaucoup', 'thanks'],
  ],
};

for (const locale of ['en', 'fr'] as const) {
  for (const [question, topic] of ASKED[locale]) {
    test(`guide ${locale}: "${question}" → ${topic}`, () => {
      const r = reply(question, guides[locale], PAGES);
      const got = r.kind === 'answer' ? r.topics.map((t) => t.id) : [`(${r.kind}) ${'topics' in r ? r.topics.map((t) => t.id).join(', ') : ''}`];
      assert.ok(got.includes(topic), `answered ${got.join(' + ')}`);
    });
  }
}

test('guide: says it does not know instead of guessing', () => {
  for (const q of ['do you sell insurance', 'recipe for jollof rice', 'asdf qwer', '???', 'what is the weather', 'are you insured']) {
    assert.equal(reply(q, guides.en, PAGES).kind, 'unknown', q);
  }
  for (const q of ['vendez-vous des assurances', 'avez-vous une assurance']) assert.equal(reply(q, guides.fr, PAGES).kind, 'unknown', q);
});

test('guide: finds a page when no topic fits', () => {
  const r = reply('ethiopian', guides.en, PAGES);
  assert.equal(r.kind === 'pages' && r.pages[0].link, '/gallery');
});

test('guide: an email address or a phone number is offered to the team', () => {
  assert.equal(reply('write me at jane@example.ca', guides.en, PAGES).kind, 'leave');
  const left = reply('64739038471', guides.en, PAGES);
  assert.equal(left.kind === 'leave' && left.phone, '64739038471');
  assert.equal(reply('my number is 416 555 0100 0', guides.en, PAGES).kind, 'leave');
});

test('guide: answers in the language of the question', () => {
  assert.equal(languageOf('combien ça coûte', guides, 'en'), 'fr');
  assert.equal(languageOf('mariage', guides, 'en'), 'fr');
  assert.equal(languageOf('how much is it', guides, 'fr'), 'en');
  assert.equal(languageOf('wedding', guides, 'fr'), 'en');
  assert.equal(languageOf('Ottawa', guides, 'fr'), 'fr');
  assert.equal(languageOf('conference', guides, 'en'), 'en');
});

test('guide and film strips use the exact names of the event planner and the contact form', () => {
  for (const locale of ['en', 'fr'] as const) {
    const sections = (page: string) => read(`pages/${locale}/${page}.json`).sections as Record<string, never>[];
    const find = (page: string, type: string) => sections(page).find((s) => (s.type as string) === type) as unknown as Record<string, never>;
    const services = find('contact', 'form').serviceOptions as string[];
    const occasions = (find('home', 'coverage').occasions as { name: string }[]).map((o) => o.name);
    const film = ['home', 'projects'].flatMap((p) => (find(p, 'filmStrip').strips as { frames: { service?: string; occasion?: string }[] }[]).flatMap((s) => s.frames));
    for (const { service, occasion } of [...film, ...guides[locale].topics]) {
      if (service) assert.ok(services.includes(service), `${locale}: ${service}`);
      if (occasion) assert.ok(occasions.includes(occasion), `${locale}: ${occasion}`);
    }
  }
});
