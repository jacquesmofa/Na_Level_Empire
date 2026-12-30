# Development notes — Na Level Empire Media website

Read this before changing anything. Items marked **(planned)** are not built
yet. Where the code and this file disagree, ask before "fixing" either one.
Owner decisions: 17–18 Oct 2026. Brand and audience: `brand-dna.md`.

## What this is

Bilingual (English + French) marketing site for Na Level Empire Media
(NLEM), a Toronto audiovisual production and event management social
enterprise. Editors change everything — text, images, lists, whole page
sections and new pages — in Sveltia CMS at `/admin`, at zero ongoing cost.

## Stack

| Concern | Tool |
| --- | --- |
| UI | React 19, TypeScript (strict), React Router 7 |
| Build | Vite 8 → `dist/` |
| Styling | Tailwind CSS 3 + brand tokens in `tailwind.config.ts` |
| Content | JSON in `src/content/`, validated by Zod inside every build |
| CMS | Sveltia CMS 0.248.0 (pinned) at `/admin`, GitHub backend, saves commit to `main` |
| CMS login | GitHub OAuth relay: Vercel functions `api/auth.ts`, `api/callback.ts` |
| Images | Cloudinary, cloud `beavj5sp`, root folder `nlem/` |
| Forms | Web3Forms → nalevel001@gmail.com (key since 26 Dec 2026); key + subjects in `src/site.config.ts`, see `docs/forms-and-email.md` |
| Hosting | Vercel (Hobby): preview per pull request, production from `main` |
| CI | GitHub Actions `ci.yml` on pull requests: `npm ci`, `npm run check`, `npm run build` |
| Node | 22 LTS (`.nvmrc`) |

## Folder structure

```
.github/workflows/ci.yml   checks on every pull request (Vercel deploys)
api/                       Vercel functions: auth.ts, callback.ts (+ oauth.test.ts)
public/
  admin/index.html         loads /admin/sveltia-cms.js (copied by the build)
  admin/config.yml         GENERATED from the schema: npm run cms:config
  favicon.svg
scripts/
  validate-content.ts      content checks (also runs inside vite build)
  cms-config.ts            builds config.yml from the Zod schema + labels
  migrate-images.ts        one-time Readdy -> Cloudinary move
  prerender.ts             writes every page as HTML + sitemap.xml + robots.txt after the build
  *.test.ts                node:test suites
src/
  site.config.ts           GitHub repo, Cloudinary, Web3Forms key + email subjects (the one place for accounts)
  main.tsx                 browser entry: hydrates prerendered HTML
  entry-server.tsx         build-time entry used by scripts/prerender.ts
  Root.tsx                 cursor + routes, shared by both entries
  content/
    schema.ts              Zod: the single source of truth
    constants.ts           locales, fixed page ids/paths (no zod: safe for the bundle)
    sharedFields.ts        which fields are shared across languages vs translated
    index.ts               typed loaders (getPage, getSettings, getNav, …)
    settings/{en,fr}/site.json
    ui/{en,fr}/strings.json            interface text (labels, states, a11y, email subjects)
    pages/{en,fr}/<id>.json            the 9 fixed pages: seo + sections[]
    custom-pages/{en,fr}/<slug>.json   pages editors create
    projects/ news/ jobs/ videos/ team/{en,fr}/<slug>.json
  blocks/                  one component per section type + BlockRenderer
  components/layout/       Navbar, Footer, CustomCursor
  components/ui/           LocalizedLink, Icon, CmsImage, SectionLabel, TargetTag
  lib/                     image.ts (Cloudinary), forms.ts (Web3Forms), locale.ts, youtube.ts
  router/                  routes for / and /fr/, Layout, PageView
  dev/                     /__blocks catalogue (development only)
PLACEHOLDERS.md            every unconfirmed item
docs/setup-checklist.md    owner setup (Vercel, Web3Forms, Cloudinary, OAuth, editors)
docs/editor-guide.md       how editors use /admin (with screenshots)
docs/forms-and-email.md    every form, where emails go, switching to the official email
docs/template-repo.md      starting another client's site from this one
```

## Content model

- **Fixed pages** (9): home, projects, media, news, impact, careers, about,
  contact, not-found. `seo` + `sections[]`. Cannot be deleted in the CMS.
- **Extra pages** (`custom-pages`): title, slug (web address), showInNav,
  navOrder, seo, sections. Served at `/<slug>` and `/fr/<slug>`; pages with
  showInNav get a menu and footer link automatically. Reserved slugs are
  listed in `RESERVED_SLUGS` (schema.ts).
- **Sections**: 18 block types, a Zod discriminated union on `type`
  (`BLOCK_LABELS` lists them). In the CMS: a list with variable types.
- **Collections**: projects, news (slug + optional body for future
  `/news/<slug>`), jobs, videos (YouTube link by hand; `source` reserved for
  automatic fetching), team. All carry `placeholder: true` until confirmed.
- **Languages**: Sveltia i18n `multiple_folders`, `en` default, `fr`. The
  validator fails the build if English and French differ in structure
  (sections, list lengths) or in shared fields (images, links, numbers,
  settings — see `sharedFields.ts`). Only text may differ.
- **Stats**: `kind: result | target`; targets show "Target" / "Objectif".

## Content rules (non-negotiable)

1. **No hardcoded copy or URLs in components.** Lint rule
   `nlem/no-hardcoded-copy` fails on visible text, alt/title/placeholder/
   aria-label strings, URLs and sentence-like strings in `src/blocks`,
   `src/components`, `src/router`. Small UI text goes in `ui/{locale}/strings.json`.
2. **Zod is the contract.** Types come from `z.infer`. To add a field or
   block: schema → label in `scripts/cms-config.ts` → `npm run cms:config` →
   JSON → component. A schema field without a CMS label stops the generator.
3. **A bad edit fails the build, never the live site.** Validation runs in
   `vite build`; on Vercel a failed build keeps the previous deployment.
4. **CMS config is generated**, never edited by hand; `npm run cms:check`
   (part of `npm run check`) fails if it is out of date.
5. **Design stays identical** unless the owner approves; visual changes ship
   with before/after screenshots in the PR.

## Real photos and films (28 Dec 2026)

- The client's own photos live in `public/images/photos/<album>/<name>.webp` (1800 px) with a
  `<name>-sm.webp` (800 px) beside each. Their sizes are listed in `src/content/photo-sizes.json`
  ("/images/photos/….webp": [width, height]); add a line for every new photo, or it loads without a
  phone version and albums cannot keep its shape.
- Films in the site's own player: `public/media/*.mp4`, each under 25 MB (Cloudflare's limit per file).
  The Two Ways trailer moves to YouTube once the company has a channel.
- New sections: `cinema` (trailer or silent loop), `formats` (one picture, every screen), albums
  (`gallery` with a title). A page with more than three titled albums gets its album covers in the header.
- Photo captions: none. The album title says what the event is.

## Images

- Content stores the plain Cloudinary URL plus `alt`. Zod accepts only
  `https://res.cloudinary.com/beavj5sp/image/upload/[v…/]nlem/…`.
  Also accepted: Pexels stock photos, and files kept in this repository
  under `public/images/` written as `/images/…` (the logo since 27 Dec 2026:
  `/images/brand/na-level-empire-logo.png`); `cld()` adds BASE_PATH to them.
- **Temporary:** `ALLOW_LEGACY_READDY_IMAGES` in schema.ts lets the
  prototype's Readdy images pass until `scripts/migrate-images.ts` runs
  (needs the unsigned Cloudinary preset `nlem_migration`; no API secret).
  Set it to `false` right after the move.
- Render images only through `<CmsImage>` (width/height required, srcset,
  sizes, lazy; `priority` for the first visible image). `src/lib/image.ts`
  adds `f_auto,q_auto,w_<n>,c_limit`.
- The Cloudinary API secret never appears in the repo, config, environment
  variables or chat. Editors upload through Cloudinary's media library with
  their own Cloudinary login.

## Commands

```
npm ci               install exact versions (behind the workspace proxy add: --noproxy=localhost with NO_PROXY unset)
npm run dev          dev server on :3000 (/__blocks shows every section type)
npm run check        lint + typecheck + validate + cms:check + tests
npm run validate     content checks only
npm run cms:config   regenerate public/admin/config.yml after schema/label changes
npm run build        validate → vite build → copy CMS into dist/admin → SSR build → prerender
npm run preview      serve dist/ locally
```

## Deploy and environment

1. One branch + pull request per phase; never commit to `main` directly.
   Merge (squash) when CI is green and the Vercel preview builds.
2. CMS saves commit straight to `main` and go live after the Vercel build.
   `/admin` on a preview also edits `main` (the live site).

Vercel environment variables (Production + Preview); nothing secret is committed:

| Name | Secret? | Used by |
| --- | --- | --- |
| `GITHUB_OAUTH_ID` | no | `api/auth.ts`, `api/callback.ts` |
| `GITHUB_OAUTH_SECRET` | **yes** | `api/callback.ts` only |
| `CMS_ALLOWED_ORIGINS` | no | extra addresses allowed to receive a login token, e.g. `https://na-level-empire-*-jacques15.vercel.app` |
| `CMS_SITE_URL` | no | optional; overrides the address in config.yml (default: Vercel's production URL) |

## Editors

- `jacquesmofa` (owner) now; a second editor is added as a collaborator
  with Write access when named. Each editor also needs a Cloudinary login.
- Fallback login: Sveltia "Sign In Using Access Token" with a fine-grained
  GitHub token limited to this repository (Contents: read and write).

## Pages, SEO and performance

- Every page in both languages is prerendered (`dist/<path>.html`); React
  hydrates it. Unknown addresses get `dist/404.html` with a real 404 status
  (no catch-all rewrite in `vercel.json`).
- Each page's `<head>` comes from its `seo` fields: title, description,
  canonical, hreflang en/fr/x-default, Open Graph/Twitter (first image of the
  page). Home adds Organization JSON-LD. `sitemap.xml` and `robots.txt` use
  `CMS_SITE_URL` or Vercel's production address.
- Fonts are self-hosted (`@fontsource`, imported in `main.tsx`) and the
  first-screen weights are preloaded. Icons are inline SVG (`Icon.tsx`).
- Animations stop under `prefers-reduced-motion`; the custom cursor only runs
  with a mouse (`pointer: fine`).

## Forms

- Contact (team choice → `[PRODUCTION]`/`[PARTNERSHIPS]`/`[CAREERS]`/`[GENERAL]`
  subject), job application dialog on Careers, newsletter on News and in the
  footer of every page. All go through `submitForm` in `src/lib/forms.ts`.
- Success is shown only when Web3Forms returns `success: true`. Honeypot
  checkbox `botcheck` (`<Honeypot />`): bots get a fake success, nothing sent.
  Keep it a checkbox: a hidden text field gets filled by browser autofill
  and silently drops real messages (happened Oct 2026).
- The visitor's email is sent as `replyto`.

## Guides

- `docs/editor-guide.md`: for the editors, with screenshots (`docs/editor-guide/`).
- `docs/template-repo.md`: reusing this repository for another client.
  Client-specific accounts live only in `src/site.config.ts`.

## Working rules

- Small commits, one concern each, plain language.
- Never commit secrets, `.env`, `node_modules/`, `dist/`.
- Never add a dependency without saying why; prefer none.
- Never claim something works until it has been run; say what was tested.
- Ask before visible design changes, deleting content or touching
  credentials. Report blockers immediately.

## GitHub Pages preview (26 Dec 2026)
- https://jacquesmofa.github.io/Na_Level_Empire/ is built by `.github/workflows/preview-pages.yml` on every save to main
  (BASE_PATH=/Na_Level_Empire/, PREVIEW=1: noindex on every page, robots.txt disallows all).
- scripts/prerender.ts now renders each page at its subfolder address (BASE_PATH), so the preview pages are complete.
- Left out of the preview: /admin (staff editor) and /api (sign-in and form relays), which run as Vercel functions.


## Launch on nalevelempire.ca (26 Dec 2026)

- Domain **nalevelempire.ca**, bought by the client at **Cloudflare** (client's own account). The site is hosted free on **Cloudflare Workers (static assets)** in the same account, project `nalevelempire`, built from this repo (`main`) by Workers Builds: build command `npm run build`, deploy command `npx wrangler deploy`, settings in `wrangler.jsonc` (serves `dist/`, 404 page, clean addresses). Node from `.nvmrc`. No environment variables needed: the site address defaults to https://nalevelempire.ca.
- Cloudflare reads `public/_headers` (security + cache headers) and `public/_redirects` (old prototype addresses /projects, /media, /news). `vercel.json` was removed: Vercel's free plan is non-commercial.
- Content comes from the client's Company Overview (Word, 26 Dec). Unconfirmed prototype content is hidden, see PLACEHOLDERS.md. Pages: Home, Services (/services, page id `projects`), Social Impact, Careers, About, Contact (EN + /fr).
- Share pictures and icons: `node scripts/share-cards.mjs` (needs Chrome + playwright-core), writes public/social/<lang>/<page>.jpg and the favicons.
- Editing (/admin): the GitHub sign-in relay in `api/` was a Vercel function and does not run on Cloudflare; until a relay is set up, editors sign in to Sveltia with a GitHub token ("Sign in with token").

- IndexNow (Bing, Yandex, Seznam…): key file public/2dbcab41e3a587cf97101e9777585d85.txt. After big changes, ping https://api.indexnow.org/indexnow with that key and the sitemap addresses.
- Live since 27 Dec 2026 at https://nalevelempire.ca (checked: 12 pages 200, 0 broken images, old addresses forward, 404 page, security headers).

## Redesign "Golden Hour" (27 Dec 2026)

- New pages: /work (Films & Awards, id `work`) and /founder (id `founder`), EN + FR.
- New section types: `coverage` (event planner; its choices travel to /contact as `?occasion=…&need=…`), `filmography`, `gradeSlider`. `gallery` now opens a full-screen viewer.
- Colours and shared classes: `tailwind.config.ts`, `src/index.css` (.btn-gold, .btn-line, .metal, .focus-lock, .rise). See brand-dna.md.
- Cloudflare publishes every push to main by itself (confirmed 27 Dec).

## Moving film and automatic guide (29 Dec 2026)

**Moving film** (`filmStrip` section, `src/blocks/FilmStripBlock.tsx`): on Home and Services, just before the event planner. The clapper claps when it comes into view, then two strips slide from left to right: events, then services. An event picture opens the planner below with its occasion chosen (`?plan=Weddings`); a service picture opens the quote form with the service ticked (`/contact?need=…`). The names must be exactly those of the planner and the contact form (a test checks this). Visitors who prefer less motion get rows they scroll by hand.

**Automatic guide** (button in the corner of every page):

- Answers live in `src/content/assistant/{en,fr}/guide.json` (CMS → Site settings → Automatic guide). Only confirmed facts go there. To teach it something, add a topic or add the visitors' words to `keywords`, in both languages.
- `src/lib/guide.ts` matches a question to a topic (accents, plurals and typing mistakes allowed), then to the text of the pages. When nothing fits it says so and offers to send the question. It is not an AI service: no cost, no outside company reads the chat, no invented answer. `scripts/guide.test.ts` holds about 110 real questions; add a line there for each question it got wrong.
- Requests are sent with the same Web3Forms key as the contact form. Subjects: `[PRODUCTION] Quote request…`, `[GENERAL] Question…`, `[REQUEST] Service we do not list yet…`, `[CALLBACK] Please call back…`. Each email carries the questions the visitor asked in the guide.
- The conversation stays in the visitor's browser tab (`sessionStorage`) until a request is sent.

## Google Search Console (29 Dec 2026)
- `public/googlecb556f8ffeaf5349.html` proves to Google that Jacques owns nalevelempire.ca. Never remove it, nor its line in `public/_redirects`.

## Service pages (30 Dec 2026)
- `/weddings`, `/live-streaming`, `/sound-and-lighting`, `/event-filming`, each also under `/fr/`. Content: `src/content/custom-pages/{en,fr}/<address>.json`.
- Each page has one working centrepiece that no other page uses: `runSheet` (the day scene by scene), `switcher` (cut between cameras), `lightDesk` (light and sound faders), `cutRoom` (one shoot, several films). A new service page needs a new idea, not a copy of one of these.
- The `service` field of a page lists it in the `serviceLinks` block, publishes the Service / BreadcrumbList / FAQPage data (`scripts/prerender.ts`) and prepares the quote form: `/contact?service=<address>` ticks `service.needs` and starts the message with `service.occasion`.
- After adding a page: `node scripts/share-cards.mjs` (share picture), a link in the footer services, and the guide topic.
- Rules for the words: only confirmed facts, no fixed prices, no promise of a delivery time.
- Looping films (`src/components/ui/LoopFilm.tsx`): silent, under 2.5 MB, start only on screen, never by themselves for visitors who ask for less motion or save data, always with a stop button. No flicker: at most three light changes a second anywhere in the picture (two dance clips were refused for this).
