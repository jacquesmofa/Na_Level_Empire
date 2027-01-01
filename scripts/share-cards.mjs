#!/usr/bin/env node
/**
 * Share pictures (Facebook, WhatsApp, LinkedIn, X, messages) and app icons, drawn in the site's own
 * colours and fonts. One 1200 × 630 JPG per page and language: public/social/<lang>/<page>.jpg.
 * Icons: public/favicon.ico, favicon-32/96.png, apple-touch-icon.png, icon-192/512(+maskable).png.
 * Run after changing a page title:  node scripts/share-cards.mjs
 * Needs Chrome and playwright-core (CHROME=/path/to/chrome, PLAYWRIGHT=/path/to/playwright-core/index.mjs).
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright-core');
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const font = (pkg, file) => `data:font/woff2;base64,${readFileSync(resolve(root, `node_modules/@fontsource/${pkg}/files/${file}`)).toString('base64')}`;
const DOMAIN = 'nalevelempire.ca';
const PAGES = ['home', 'projects', 'content', 'work', 'gallery', 'impact', 'careers', 'about', 'founder', 'contact'];
const SLUG = { home: 'home', projects: 'services', content: 'content', work: 'work', gallery: 'gallery', impact: 'impact', careers: 'careers', about: 'about', founder: 'founder', contact: 'contact' };
const crest = `data:image/webp;base64,${readFileSync(resolve(root, 'public/images/brand/nle-crest.webp')).toString('base64')}`;
const mark = `<img src="${crest}" alt="">`;
// The founder's own page shows his portrait on its share picture.
const portrait = `data:image/webp;base64,${readFileSync(resolve(root, 'public/images/photos/founder/ceo.webp')).toString('base64')}`;
const css = `
@font-face { font-family: B; src: url(${font('bebas-neue', 'bebas-neue-latin-400-normal.woff2')}); }
@font-face { font-family: S; font-weight: 600; src: url(${font('syne', 'syne-latin-600-normal.woff2')}); }
@font-face { font-family: S; font-weight: 700; src: url(${font('syne', 'syne-latin-700-normal.woff2')}); }
@font-face { font-family: D; font-weight: 500; src: url(${font('dm-sans', 'dm-sans-latin-500-normal.woff2')}); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: #FBF7EF; color: #2B211A; font-family: D, sans-serif; position: relative; padding: 62px 80px; display: flex; flex-direction: column; }
body::before { content: ''; position: absolute; inset: 0; background: radial-gradient(760px 520px at 96% 0%, rgba(239,200,119,.75), transparent 70%), radial-gradient(520px 380px at 0% 100%, rgba(233,160,104,.28), transparent 70%); }
.frame { position: absolute; inset: 30px; --c: #9A6630; background: linear-gradient(var(--c) 0 0) 0 0/44px 3px, linear-gradient(var(--c) 0 0) 0 0/3px 44px, linear-gradient(var(--c) 0 0) 100% 0/44px 3px, linear-gradient(var(--c) 0 0) 100% 0/3px 44px, linear-gradient(var(--c) 0 0) 0 100%/44px 3px, linear-gradient(var(--c) 0 0) 0 100%/3px 44px, linear-gradient(var(--c) 0 0) 100% 100%/44px 3px, linear-gradient(var(--c) 0 0) 100% 100%/3px 44px; background-repeat: no-repeat; }
.brand, .kicker, h1, .foot, .wave { position: relative; }
.brand { display: flex; align-items: center; gap: 22px; }
.brand img { height: 118px; }
.name { font-family: B; font-size: 52px; letter-spacing: .04em; line-height: .88; }
.name small { display: block; font-size: 52px; color: #80551C; }
.kicker { margin-top: 38px; font-family: S; font-weight: 700; font-size: 21px; color: #80551C; }
h1 { margin-top: 12px; font-family: B; font-weight: 400; font-size: 128px; line-height: .9; max-width: 1020px; }
h1 em { font-style: normal; background: linear-gradient(100deg,#8a5a28,#c8922a 45%,#dca544 60%,#8a5a28); -webkit-background-clip: text; color: transparent; }
.wave { position: absolute; left: 0; right: 0; bottom: 96px; height: 70px; display: flex; align-items: center; justify-content: space-between; opacity: .55; }
.wave i { width: 4px; background: #C8922A; }
.portrait { position: absolute; right: 80px; top: 66px; width: 308px; height: 385px; object-fit: cover; border-radius: 16px; }
.with-portrait h1 { max-width: 700px; }
.foot { margin-top: auto; display: flex; justify-content: space-between; align-items: center; font-size: 24px; }
.foot b { font-family: S; font-weight: 700; }
`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--no-sandbox'],
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
let n = 0;
for (const lang of ['en', 'fr']) {
  mkdirSync(resolve(root, `public/social/${lang}`), { recursive: true });
  const tagline = lang === 'en' ? 'Film, audiovisual and events, Toronto' : 'Cinéma, audiovisuel et événements, Toronto';
  // The fixed pages, then the service pages (src/content/custom-pages).
  const extra = readdirSync(resolve(root, `src/content/custom-pages/${lang}`)).map((f) => f.replace('.json', ''));
  for (const id of [...PAGES, ...extra]) {
    const p = read(extra.includes(id) ? `src/content/custom-pages/${lang}/${id}.json` : `src/content/pages/${lang}/${id}.json`);
    const first = p.sections[0];
    let kicker, title;
    if (first.type === 'hero') {
      kicker = first.eyebrow;
      title = `${first.headlineLines.join(' ')} <em>${esc(first.headlineAccent)}</em>`;
    } else {
      kicker = first.eyebrow;
      title = `${esc(first.title)} <em>${esc(first.titleAccent || '')}</em>`;
    }
    const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${css}</style></head><body${id === 'founder' ? ' class="with-portrait"' : ''}><div class="frame"></div>${id === 'founder' ? `<img class="portrait" src="${portrait}" alt="">` : ''}
      <div class="brand">${mark}<div class="name">NA LEVEL<small>EMPIRE</small></div></div>
      <p class="kicker">${esc(kicker)}</p><h1>${title}</h1>
      <div class="wave">${Array.from({ length: 150 }, (_, i) => `<i style="height:${Math.round(6 + 64 * Math.abs(Math.sin(i * 0.19) * Math.sin(i * 0.83 + 1)))}px"></i>`).join('')}</div>
      <div class="foot"><b>${DOMAIN}</b><span>${esc(tagline)}</span></div></body></html>`;
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      const h = document.querySelector('h1');
      let s = 128;
      while (h.scrollHeight > 215 && s > 60) h.style.fontSize = `${(s -= 4)}px`;
    });
    writeFileSync(resolve(root, `public/social/${lang}/${(SLUG[id] ?? id)}.jpg`), await page.screenshot({ type: 'jpeg', quality: 86 }));
    n++;
  }
}
// Icons from the same monogram.
const icon = async (size, file, pad = 0) => {
  await page.setViewportSize({ width: size, height: size });
  const inner = Math.round(size * (1 - pad * 2));
  await page.setContent(
    `<html><body style="margin:0;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:${pad ? '#FBF7EF' : 'transparent'}">${mark.replace('<img ', `<img style="width:${inner}px;height:${inner}px;object-fit:contain" `)}</body></html>`,
  );
  const buf = await page.screenshot({ type: 'png', omitBackground: !pad });
  writeFileSync(resolve(root, `public/${file}`), buf);
  return buf;
};
const png16 = await icon(16, 'favicon-16.png');
const png32 = await icon(32, 'favicon-32.png');
const png48 = await icon(48, 'favicon-48.png');
await icon(96, 'favicon-96.png');
await icon(180, 'apple-touch-icon.png', 0.08);
await icon(192, 'icon-192.png');
await icon(512, 'icon-512.png');
await icon(192, 'icon-maskable-192.png', 0.12);
await icon(512, 'icon-maskable-512.png', 0.12);
// favicon.ico holding the 16, 32 and 48 px PNGs.
const imgs = [
  [16, png16],
  [32, png32],
  [48, png48],
];
const head = Buffer.alloc(6 + 16 * imgs.length);
head.writeUInt16LE(0, 0);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(imgs.length, 4);
let off = head.length;
imgs.forEach(([s, b], i) => {
  const o = 6 + i * 16;
  head.writeUInt8(s, o);
  head.writeUInt8(s, o + 1);
  head.writeUInt8(0, o + 2);
  head.writeUInt8(0, o + 3);
  head.writeUInt16LE(1, o + 4);
  head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(b.length, o + 8);
  head.writeUInt32LE(off, o + 12);
  off += b.length;
});
writeFileSync(resolve(root, 'public/favicon.ico'), Buffer.concat([head, ...imgs.map(([, b]) => b)]));
await browser.close();
console.log(`${n} share pictures and the icons written.`);
