import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { serviceJsonLd } from './prerender.ts';

const root = resolve(import.meta.dirname, '..');
const read = (p: string) => JSON.parse(readFileSync(resolve(root, 'src/content', p), 'utf8'));
type Section = { type: string; [k: string]: unknown };
const slugs = ['weddings', 'live-streaming', 'sound-and-lighting', 'event-filming'];

for (const locale of ['en', 'fr'] as const) {
  const pages = slugs.map((s) => read(`custom-pages/${locale}/${s}.json`));
  const form = (read(`pages/${locale}/contact.json`).sections as Section[]).find((s) => s.type === 'form') as unknown as { serviceOptions: string[] };
  const planner = (read(`pages/${locale}/home.json`).sections as Section[]).find((s) => s.type === 'coverage') as unknown as { occasions: { name: string }[] };

  test(`${locale}: service pages prepare the quote form with words the form knows`, () => {
    for (const p of pages) {
      for (const n of p.service.needs) assert.ok(form.serviceOptions.includes(n), `${p.slug}: ${n}`);
      if (p.service.occasion) assert.ok(planner.occasions.some((o) => o.name === p.service.occasion), `${p.slug}: ${p.service.occasion}`);
      const links = JSON.stringify(p).match(/\/contact\?service=[\w-]+/g) ?? [];
      assert.ok(links.length >= 2, `${p.slug} has quote buttons`);
      for (const l of links) assert.equal(l, `/contact?service=${p.slug}`);
    }
  });

  test(`${locale}: every service page has its own centrepiece, title, description and share picture`, () => {
    const pieces = pages.map((p) => p.sections.find((s: Section) => ['runSheet', 'switcher', 'lightDesk', 'cutRoom'].includes(s.type))?.type);
    assert.equal(new Set(pieces).size, slugs.length);
    assert.equal(new Set(pages.map((p) => p.seo.title)).size, slugs.length);
    assert.equal(new Set(pages.map((p) => p.seo.description)).size, slugs.length);
    for (const s of slugs) assert.ok(existsSync(resolve(root, `public/social/${locale}/${s}.jpg`)), s);
  });

  test(`${locale}: links between pages lead somewhere`, () => {
    const known = new Set(readdirSync(resolve(root, 'src/content/custom-pages', locale)).map((f) => `/${f.replace('.json', '')}`));
    const text = ['pages', 'custom-pages', 'settings', 'assistant'].flatMap((d) => readdirSync(resolve(root, 'src/content', d, locale)).map((f) => readFileSync(resolve(root, 'src/content', d, locale, f), 'utf8'))).join('');
    const fixed = ['/', '/services', '/content-creation', '/work', '/gallery', '/impact', '/careers', '/about', '/founder', '/contact'];
    for (const [, link] of text.matchAll(/"link": "(\/[^"]*)"/g)) {
      const path = link.split(/[?#]/)[0];
      assert.ok(fixed.includes(path) || known.has(path), link);
    }
  });

  test(`${locale}: edit table keeps only shots that exist`, () => {
    const cut = pages[3].sections.find((s: Section) => s.type === 'cutRoom');
    for (const v of cut.versions) for (const n of v.picks) assert.ok(n <= cut.clips.length);
  });
}

test('structured data: the service, its place in the site and its questions', () => {
  const page = read('custom-pages/en/weddings.json');
  const o = { site: 'https://x.ca', path: '/weddings', locale: 'en', siteName: 'NLE', phone: '+1 (437) 551-3155', email: 'a@b.ca', servicesPath: '/services', servicesTitle: 'Services' };
  const graph = (serviceJsonLd(page, o) as { '@graph': Record<string, unknown>[] })['@graph'];
  assert.deepEqual(graph.map((g) => g['@type']), ['Service', 'BreadcrumbList', 'FAQPage']);
  assert.equal(graph[0].url, 'https://x.ca/weddings');
  assert.equal((graph[2].mainEntity as unknown[]).length, page.sections.find((s: Section) => s.type === 'faq').items.length);
});
