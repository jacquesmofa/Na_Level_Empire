#!/usr/bin/env node
/**
 * Share pictures (Facebook, WhatsApp, LinkedIn, X, messages) and app icons, drawn in the site's own
 * colours and fonts. One 1200 × 630 JPG per page and language: public/social/<lang>/<page>.jpg.
 * Icons: public/favicon.ico, favicon-32/96.png, apple-touch-icon.png, icon-192/512(+maskable).png.
 * Run after changing a page title:  node scripts/share-cards.mjs
 * Needs Chrome and playwright-core (CHROME=/path/to/chrome, PLAYWRIGHT=/path/to/playwright-core/index.mjs).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright-core");
const read = (p) => JSON.parse(readFileSync(resolve(root, p), "utf8"));
const font = (pkg, file) =>
  `data:font/woff2;base64,${readFileSync(resolve(root, `node_modules/@fontsource/${pkg}/files/${file}`)).toString("base64")}`;
const DOMAIN = "nalevelempire.ca";
const PAGES = ["home", "projects", "impact", "careers", "about", "contact"];
const SLUG = {
  home: "home",
  projects: "services",
  impact: "impact",
  careers: "careers",
  about: "about",
  contact: "contact",
};
const mark = `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#2C2C2E"/><rect x="6" y="6" width="52" height="52" rx="8" fill="none" stroke="#C8922A" stroke-width="2"/><path d="M17 46V18h6l11 17V18h5v28h-6L22 29v17z" fill="#C8922A"/><path d="M42 18h5v23h8v5H42z" fill="#FDFCF0"/></svg>`;
const css = `
@font-face { font-family: B; src: url(${font("bebas-neue", "bebas-neue-latin-400-normal.woff2")}); }
@font-face { font-family: S; font-weight: 600; src: url(${font("syne", "syne-latin-600-normal.woff2")}); }
@font-face { font-family: S; font-weight: 700; src: url(${font("syne", "syne-latin-700-normal.woff2")}); }
@font-face { font-family: D; font-weight: 500; src: url(${font("dm-sans", "dm-sans-latin-500-normal.woff2")}); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: #1E1E20; color: #FDFCF0; font-family: D, sans-serif; position: relative; padding: 64px 80px; display: flex; flex-direction: column; }
body::before { content: ''; position: absolute; inset: 0; background: radial-gradient(900px 520px at 100% 0%, rgba(200,146,42,.22), transparent 60%), repeating-linear-gradient(90deg, rgba(253,252,240,.035) 0 1px, transparent 1px 120px); }
.frame { position: absolute; inset: 28px; border: 1px solid rgba(200,146,42,.35); }
.brand, .kicker, h1, .foot { position: relative; }
.brand { display: flex; align-items: center; gap: 20px; }
.brand svg { width: 84px; height: 84px; }
.name { font-family: B; font-size: 46px; letter-spacing: .05em; line-height: .9; }
.name small { display: block; font-family: S; font-weight: 600; font-size: 15px; letter-spacing: .45em; color: #C8922A; margin-top: 8px; }
.kicker { margin-top: 52px; font-family: S; font-weight: 700; font-size: 20px; letter-spacing: .3em; text-transform: uppercase; color: #C8922A; display: flex; align-items: center; gap: 18px; }
.kicker::before { content: ''; width: 56px; border-top: 2px solid #C8922A; }
h1 { margin-top: 18px; font-family: B; font-weight: 400; font-size: 112px; line-height: .92; letter-spacing: .01em; max-width: 1000px; }
h1 em { font-style: normal; color: #C8922A; }
.foot { margin-top: auto; display: flex; justify-content: space-between; align-items: center; font-size: 22px; color: rgba(253,252,240,.7); }
.foot b { font-family: S; font-weight: 700; color: #FDFCF0; letter-spacing: .04em; }
.foot span:last-child { font-family: S; font-weight: 600; font-size: 16px; letter-spacing: .28em; text-transform: uppercase; color: #C8922A; }
`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
let n = 0;
for (const lang of ["en", "fr"]) {
  mkdirSync(resolve(root, `public/social/${lang}`), { recursive: true });
  const tagline =
    lang === "en"
      ? "Film · Audiovisual · Events — Toronto"
      : "Cinéma · Audiovisuel · Événements — Toronto";
  for (const id of PAGES) {
    const p = read(`src/content/pages/${lang}/${id}.json`);
    const first = p.sections[0];
    let kicker, title;
    if (first.type === "hero") {
      kicker = lang === "en" ? "Since 2011" : "Depuis 2011";
      title = `${first.headlineLines.join(" ")} <em>${esc(first.headlineAccent)}</em>`;
    } else {
      kicker = first.eyebrow;
      title = `${esc(first.title)} <em>${esc(first.titleAccent || "")}</em>`;
    }
    const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${css}</style></head><body><div class="frame"></div>
      <div class="brand">${mark}<div class="name">NA LEVEL<small>EMPIRE</small></div></div>
      <p class="kicker">${esc(kicker)}</p><h1>${title}</h1>
      <div class="foot"><b>${DOMAIN}</b><span>${esc(tagline)}</span></div></body></html>`;
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      const h = document.querySelector("h1");
      let s = 112;
      while (h.scrollHeight > 260 && s > 60) h.style.fontSize = `${(s -= 4)}px`;
    });
    writeFileSync(
      resolve(root, `public/social/${lang}/${SLUG[id]}.jpg`),
      await page.screenshot({ type: "jpeg", quality: 86 }),
    );
    n++;
  }
}
// Icons from the same monogram.
const icon = async (size, file, pad = 0) => {
  await page.setViewportSize({ width: size, height: size });
  const inner = Math.round(size * (1 - pad * 2));
  await page.setContent(
    `<html><body style="margin:0;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:${pad ? "#2C2C2E" : "transparent"}">${mark.replace("<svg ", `<svg width="${inner}" height="${inner}" `)}</body></html>`,
  );
  const buf = await page.screenshot({ type: "png", omitBackground: !pad });
  writeFileSync(resolve(root, `public/${file}`), buf);
  return buf;
};
const png16 = await icon(16, "favicon-16.png");
const png32 = await icon(32, "favicon-32.png");
const png48 = await icon(48, "favicon-48.png");
await icon(96, "favicon-96.png");
await icon(180, "apple-touch-icon.png", 0.08);
await icon(192, "icon-192.png");
await icon(512, "icon-512.png");
await icon(192, "icon-maskable-192.png", 0.12);
await icon(512, "icon-maskable-512.png", 0.12);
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
writeFileSync(
  resolve(root, "public/favicon.ico"),
  Buffer.concat([head, ...imgs.map(([, b]) => b)]),
);
await browser.close();
console.log(`${n} share pictures and the icons written.`);
