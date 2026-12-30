/**
 * Content schemas: the single source of truth for every JSON file in
 * src/content/. The CMS config (public/admin/config.yml, phase c) mirrors
 * these, and `npm run validate` checks every file against them before each
 * build, so a bad edit fails the build instead of breaking the live site.
 *
 * TypeScript types are inferred from these schemas; never write them by hand.
 *
 * This file imports only zod, ./constants.ts and ../site.config.ts: it is also loaded directly
 * by Node in scripts/validate-content.ts. The site itself imports only types
 * from here, so zod never ships to visitors.
 */
import { z } from 'zod';
import { INQUIRY_TOPICS, SITE_CONFIG } from '../site.config.ts';

export { LOCALES, DEFAULT_LOCALE, PAGE_IDS, type Locale, type PageId } from './constants.ts';

// ---------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------

const text = (max: number) => z.string().trim().min(1, 'cannot be empty').max(max, `must be ${max} characters or fewer`);
const optionalText = (max: number) => z.string().trim().max(max, `must be ${max} characters or fewer`).optional();

/** A site path ("/contact") or a full web/email/phone link. */
export const LinkSchema = z
  .string()
  .trim()
  .regex(/^(\/[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+|#)$/, 'must be a site path like /contact, a full https:// link, mailto: or tel:');

/** Images must live in our Cloudinary account, inside the client's folder. */
const { cloud: CLOUD, folder: FOLDER } = SITE_CONFIG.cloudinary;
export const CLOUDINARY_IMAGE = new RegExp(
  `^https://res\\.cloudinary\\.com/${CLOUD}/image/upload/(?:v\\d+/)?${FOLDER}/[\\w\\-./%]+\\.(?:jpe?g|png|webp|avif|gif|svg)$`,
  'i',
);

/**
 * TEMPORARY: the prototype's Readdy images are accepted until they are moved
 * to Cloudinary (scripts/migrate-images). Set to false right after the move;
 * a test then guarantees no Readdy URL can come back.
 */
export const ALLOW_LEGACY_READDY_IMAGES = false;
const LEGACY_READDY = /^https:\/\/(?:readdy\.ai\/api\/search-image\?|storage\.readdy-site\.link\/)/;
/** Licence-free Pexels stock photos stand in until NLEM's own photos are uploaded (listed in PLACEHOLDERS.md). */
const STOCK_PEXELS = /^https:\/\/images\.pexels\.com\/photos\/\d+\/pexels-photo-\d+\.(?:jpeg|jpg|png)$/;
/** Files kept in this repository under public/images/ (e.g. the logo, sent by the client on 27 Dec 2026). */
/** Also public/media/photos/: stock photos brought in on 29 Dec 2026, so that nothing loads from another website. */
export const SITE_IMAGE = /^\/(?:images|media\/photos)\/[\w\-/]+\.(?:png|jpe?g|webp|svg)$/i;

/** Short films kept in this repository (public/media/), each under 25 MB. */
export const SITE_VIDEO = /^\/media\/[\w-]+\.mp4$/;

export const ImageSchema = z.strictObject({
  url: z
    .string()
    .refine(
      (u) => CLOUDINARY_IMAGE.test(u) || STOCK_PEXELS.test(u) || SITE_IMAGE.test(u) || (ALLOW_LEGACY_READDY_IMAGES && LEGACY_READDY.test(u)),
      `must be an image uploaded to our Cloudinary (res.cloudinary.com/${CLOUD}/…/${FOLDER}/…) or a Pexels stock photo; pick it with the image button`,
    ),
  alt: text(150),
});

export const ButtonSchema = z.strictObject({
  label: text(40),
  link: LinkSchema,
});

export const SeoSchema = z.strictObject({
  title: text(70),
  description: z.string().trim().min(50, 'should be at least 50 characters').max(170, 'must be 170 characters or fewer'),
});

export const IconSchema = z.enum(['camera', 'live', 'team', 'film', 'stack', 'time', 'home', 'chart', 'play']);
export type IconName = z.infer<typeof IconSchema>;

export const StatSchema = z.strictObject({
  value: text(12),
  suffix: optionalText(4),
  label: text(60),
  /** Targets are shown with visible "Target" wording until confirmed. */
  kind: z.enum(['result', 'target']).optional(),
});

// ---------------------------------------------------------------------------
// Section blocks (each page is an ordered list of these)
// ---------------------------------------------------------------------------

const block = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) => z.strictObject({ type: z.literal(type), ...shape });

export const HeroBlock = block('hero', {
  eyebrow: text(60),
  headlineLines: z.array(text(20)).min(1).max(4),
  headlineAccent: text(20),
  intro: text(240),
  buttons: z.array(ButtonSchema).max(2),
  stats: z.array(StatSchema).max(4),
  reel: z.array(ImageSchema).min(2).max(8),
});

export const PageHeaderBlock = block('pageHeader', {
  eyebrow: text(60),
  title: text(40),
  titleAccent: optionalText(30),
  /** "page" is the standard inner-page header; "full" fills the screen (used by the 404 page). */
  size: z.enum(['page', 'full']).optional(),
  text: optionalText(300),
  buttons: z.array(ButtonSchema).max(2).optional(),
  watermark: optionalText(6),
});

export const RichTextBlock = block('richText', {
  label: optionalText(60),
  paragraphs: z.array(text(1200)).min(1).max(12),
  width: z.enum(['narrow', 'wide']).optional(),
});

export const QuoteBlock = block('quote', {
  /** Optional story text shown in a card beside the quote. */
  paragraphs: z.array(text(1200)).max(8).optional(),
  quote: text(240),
  source: optionalText(80),
});

export const CardSchema = z.strictObject({
  icon: IconSchema.optional(),
  image: ImageSchema.optional(),
  title: text(60),
  text: text(400),
  link: LinkSchema.optional(),
});

export const CardGridBlock = block('cardGrid', {
  label: optionalText(60),
  /** services: light cards with image; pillars: large numbered dark cards; perks: icon list on dark band; values: gold-ruled text on dark band. */
  style: z.enum(['services', 'pillars', 'perks', 'values']),
  cards: z.array(CardSchema).min(1).max(12),
});

export const StatsBandBlock = block('statsBand', {
  /** band: large gold numbers in a row; tiles: three coloured tiles. */
  style: z.enum(['band', 'tiles']),
  stats: z.array(StatSchema).min(1).max(6),
});

export const TextImageBlock = block('textImage', {
  label: optionalText(60),
  title: text(80),
  paragraphs: z.array(text(1200)).min(1).max(8),
  image: ImageSchema,
  imageSide: z.enum(['left', 'right']).optional(),
  background: z.enum(['dark', 'light']).optional(),
  button: ButtonSchema.optional(),
});

export const GalleryBlock = block('gallery', {
  label: optionalText(60),
  /** Event name. The photos themselves carry no captions. */
  title: optionalText(80),
  /** Place and date. */
  details: optionalText(120),
  text: optionalText(400),
  button: ButtonSchema.optional(),
  images: z.array(ImageSchema).min(2).max(24),
  background: z.enum(['dark', 'light']).optional(),
});

export const VideoBlock = block('video', {
  label: optionalText(60),
  title: text(100),
  youtubeUrl: z.url({ message: 'must be a YouTube link' }).regex(/youtube\.com|youtu\.be/, 'must be a YouTube link'),
  caption: optionalText(200),
});

export const PartnersBlock = block('partners', {
  label: text(60),
  partners: z
    .array(
      z.strictObject({
        name: text(60),
        logo: ImageSchema.optional(),
        url: LinkSchema.optional(),
        placeholder: z.boolean().optional(),
      }),
    )
    .min(1)
    .max(30),
});

export const CallToActionBlock = block('callToAction', {
  title: text(80),
  text: optionalText(300),
  buttons: z.array(ButtonSchema).min(1).max(2),
  style: z.enum(['gold', 'dark']).optional(),
});

export const FormBlock = block('form', {
  form: z.enum(['quote']),
  formTitle: text(60),
  /** "Which team should this reach?" Each choice tags the email subject (src/site.config.ts). */
  topics: z
    .array(z.strictObject({ topic: z.enum(INQUIRY_TOPICS), label: text(40) }))
    .min(1)
    .max(INQUIRY_TOPICS.length)
    .refine((t) => new Set(t.map((x) => x.topic)).size === t.length, 'each team can only be listed once'),
  fields: z.strictObject({
    topic: text(40),
    firstName: text(30),
    firstNamePlaceholder: text(40),
    lastName: text(30),
    lastNamePlaceholder: text(40),
    organization: text(30),
    organizationPlaceholder: text(60),
    email: text(30),
    emailPlaceholder: text(60),
    services: text(40),
    budget: text(40),
    budgetPlaceholder: text(40),
    message: text(40),
    messagePlaceholder: text(200),
  }),
  serviceOptions: z.array(text(40)).min(1).max(12),
  budgetOptions: z.array(text(40)).min(1).max(8),
  submitLabel: text(30),
  sendingLabel: text(30),
  successTitle: text(40),
  successText: text(200),
  errorText: text(200),
  panel: z.strictObject({
    title: text(60),
    text: text(400),
    locationLabel: text(30),
    emailLabel: text(30),
    phoneLabel: text(30),
    hoursLabel: text(30),
    followLabel: text(30),
  }),
});

export const ProjectsGridBlock = block('projectsGrid', {
  showFilters: z.boolean().optional(),
  filterLabels: z.strictObject({
    all: text(20),
    current: text(20),
    past: text(20),
    av: text(20),
    event: text(20),
    stream: text(20),
    doc: text(20),
  }),
  cardLink: LinkSchema.optional(),
});

export const LatestWorkBlock = block('latestWork', {
  label: text(60),
  items: z
    .array(
      z.strictObject({
        category: text(30),
        title: text(80),
        image: ImageSchema,
        link: LinkSchema.optional(),
      }),
    )
    .length(3, 'needs exactly 3 items (one large, two small)'),
  button: ButtonSchema,
});

export const NewsFeedBlock = block('newsFeed', {
  categories: z
    .array(
      z.strictObject({
        key: z.string().regex(/^[a-z0-9-]+$/),
        label: text(40),
      }),
    )
    .min(1)
    .max(12),
  categoriesTitle: text(30),
  newsletterTitle: text(30),
  newsletterText: text(240),
  namePlaceholder: text(40),
  emailPlaceholder: text(40),
  subscribeLabel: text(30),
  subscribingLabel: text(30),
  subscribedText: text(120),
  errorText: text(160),
  followTitle: text(30),
});

export const JobsListBlock = block('jobsList', {
  applyLabel: text(30),
  /** "Apply Now" opens this application form, with the job already chosen. */
  application: z.strictObject({
    title: text(60),
    intro: optionalText(240),
    roleLabel: text(30),
    name: text(30),
    namePlaceholder: text(40),
    email: text(30),
    emailPlaceholder: text(60),
    phone: text(30),
    phonePlaceholder: text(40),
    portfolio: text(40),
    portfolioPlaceholder: text(80),
    why: text(40),
    whyPlaceholder: text(200),
    submitLabel: text(30),
    sendingLabel: text(30),
    successTitle: text(40),
    successText: text(200),
    errorText: text(200),
    closeLabel: text(30),
  }),
});

export const VideoGridBlock = block('videoGrid', {
  showChannelCard: z.boolean().optional(),
  channel: z.strictObject({
    initials: text(3),
    name: text(60),
    details: text(160),
    url: LinkSchema,
    buttonLabel: text(40),
  }),
  featuredVideo: z.strictObject({
    title: text(100),
    embedUrl: z.url().regex(/youtube\.com|youtu\.be/, 'must be a YouTube link'),
  }),
  label: text(60),
});

export const TeamGridBlock = block('teamGrid', {
  label: text(60),
});

/**
 * Moving film: each strip is a list of pictures sliding from left to right. A picture opens the event
 * planner of the same page with its occasion chosen, or the quote form with its service ticked.
 */
export const FilmStripBlock = block('filmStrip', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(200),
  strips: z
    .array(
      z.strictObject({
        name: text(30),
        frames: z
          .array(
            z.strictObject({
              title: text(40),
              image: ImageSchema,
              /** Same words as an occasion of the event planner. */
              occasion: optionalText(40),
              /** Same words as a service of the contact form. */
              service: optionalText(40),
            }),
          )
          .min(6)
          .max(14),
      }),
    )
    .min(1)
    .max(3),
  pauseLabel: text(40),
  playLabel: text(40),
  previousLabel: text(40),
  nextLabel: text(40),
});

/** "What are you planning?" picker: each occasion suggests services, which are carried into the quote form. */
export const CoverageBlock = block('coverage', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(300),
  occasions: z
    .array(
      z.strictObject({
        name: text(40),
        image: ImageSchema,
        /** Use the same words as the services in the contact form, so they arrive ticked. */
        services: z.array(text(40)).min(1).max(9),
      }),
    )
    .min(2)
    .max(12),
  servicesLabel: text(60),
  buttonLabel: text(40),
});

export const FilmographyBlock = block('filmography', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(400),
  works: z
    .array(
      z.strictObject({
        title: text(60),
        genre: text(60),
        year: optionalText(20),
        note: optionalText(240),
        role: text(80),
        image: ImageSchema.optional(),
      }),
    )
    .max(16),
  /** Show upright pictures as whole posters. */
  posters: z.boolean().optional(),
  awardsLabel: optionalText(60),
  awards: z
    .array(z.strictObject({ year: text(10), title: text(80), text: text(200) }))
    .max(12)
    .optional(),
});

/** A film in the site's own player. "loop": silent, plays by itself while on screen; otherwise click to play, with sound. */
export const CinemaBlock = block('cinema', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(500),
  video: z.string().regex(SITE_VIDEO, 'must be a file in public/media/, like /media/trailer.mp4'),
  image: ImageSchema,
  loop: z.boolean(),
  playLabel: text(40),
  /** Only for a film that plays by itself. */
  pauseLabel: optionalText(40),
  button: ButtonSchema.optional(),
});

/** One picture reframed for each screen: YouTube, Reels, feed. */
export const FormatsBlock = block('formats', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(400),
  image: ImageSchema,
  formats: z
    .array(z.strictObject({ name: text(40), ratio: z.enum(['16:9', '9:16', '1:1', '4:5']), text: text(160) }))
    .min(2)
    .max(4),
});

export const GradeSliderBlock = block('gradeSlider', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(300),
  image: ImageSchema,
  rawLabel: text(30),
  gradedLabel: text(30),
});

// --- Service pages (/weddings, /live-streaming, …): each has its own working centrepiece ---

export const ServiceHeroBlock = block('serviceHero', {
  eyebrow: text(60),
  title: text(30),
  titleAccent: text(40),
  text: text(320),
  buttons: z.array(ButtonSchema).min(1).max(2),
  image: ImageSchema,
  imageSide: z.enum(['left', 'right']).optional(),
  /** Short silent film that fades in over the photo. */
  film: z.strictObject({ video: z.string().regex(SITE_VIDEO, 'must be a file in public/media/, like /media/trailer.mp4'), alt: text(150), playLabel: text(40), pauseLabel: text(40) }).optional(),
  facts: z
    .array(z.strictObject({ label: text(40), text: text(120) }))
    .min(2)
    .max(4),
});

/** A day told scene by scene, on a film slate. */
export const RunSheetBlock = block('runSheet', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(300),
  sceneLabel: text(20),
  crewLabel: text(40),
  scenes: z
    .array(z.strictObject({ title: text(50), text: text(320), crew: z.array(text(50)).min(1).max(4), image: ImageSchema }))
    .min(3)
    .max(6),
});

/** A small control desk: the visitor cuts between cameras. */
export const SwitcherBlock = block('switcher', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(300),
  onAirLabel: text(20),
  camerasLabel: text(60),
  autoLabel: text(40),
  stopLabel: text(40),
  cameras: z
    .array(z.strictObject({ name: text(30), text: text(140), image: ImageSchema }))
    .min(3)
    .max(4),
});

const level = z.number().int().min(0).max(100);
/** A lighting and sound desk with real faders over a dark stage. */
export const LightDeskBlock = block('lightDesk', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(300),
  image: ImageSchema,
  frontLabel: text(24),
  washLabel: text(24),
  backLabel: text(24),
  soundLabel: text(24),
  presetsLabel: text(40),
  presets: z
    .array(z.strictObject({ name: text(30), text: text(200), front: level, wash: level, back: level, sound: level }))
    .min(2)
    .max(4),
});

/** An edit table: one set of shots, several finished films. */
export const CutRoomBlock = block('cutRoom', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(300),
  clipsLabel: text(60),
  playLabel: text(30),
  pauseLabel: text(30),
  clips: z.array(ImageSchema).min(6).max(12),
  versions: z
    .array(
      z.strictObject({
        name: text(40),
        text: text(220),
        ratio: z.enum(['16:9', '9:16']),
        /** Which shots are kept: 1 is the first one. */
        picks: z.array(z.number().int().min(1).max(12)).min(2).max(12),
      }),
    )
    .min(2)
    .max(4),
});

export const DetailListBlock = block('detailList', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(400),
  items: z
    .array(z.strictObject({ title: text(60), text: text(300) }))
    .min(3)
    .max(8),
  button: ButtonSchema.optional(),
});

export const FaqBlock = block('faq', {
  label: optionalText(60),
  title: text(80),
  items: z
    .array(z.strictObject({ question: text(120), answer: text(500) }))
    .min(3)
    .max(10),
});

/** Links to every service page (the page it sits on is left out). Pictures and texts come from those pages. */
export const ServiceLinksBlock = block('serviceLinks', {
  label: optionalText(60),
  title: text(80),
  text: optionalText(300),
});

export const SectionBlock = z.discriminatedUnion('type', [
  HeroBlock,
  PageHeaderBlock,
  RichTextBlock,
  QuoteBlock,
  CardGridBlock,
  StatsBandBlock,
  TextImageBlock,
  GalleryBlock,
  VideoBlock,
  PartnersBlock,
  CallToActionBlock,
  FormBlock,
  ProjectsGridBlock,
  LatestWorkBlock,
  NewsFeedBlock,
  JobsListBlock,
  VideoGridBlock,
  TeamGridBlock,
  CoverageBlock,
  FilmStripBlock,
  FilmographyBlock,
  GradeSliderBlock,
  CinemaBlock,
  FormatsBlock,
  ServiceHeroBlock,
  RunSheetBlock,
  SwitcherBlock,
  LightDeskBlock,
  CutRoomBlock,
  DetailListBlock,
  FaqBlock,
  ServiceLinksBlock,
]);
export type Section = z.infer<typeof SectionBlock>;
export type SectionType = Section['type'];
export type SectionOf<T extends SectionType> = Extract<Section, { type: T }>;

export const PageSchema = z.strictObject({
  seo: SeoSchema,
  sections: z.array(SectionBlock).min(1, 'a page needs at least one section'),
});
export type Page = z.infer<typeof PageSchema>;

/** Paths editors cannot use for new pages (fixed pages and system folders). */
export const RESERVED_SLUGS = [
  'services',
  'projects',
  'media',
  'news',
  'impact',
  'careers',
  'about',
  'founder',
  'work',
  'gallery',
  'content-creation',
  'contact',
  'fr',
  'en',
  'admin',
  'api',
  'assets',
  '__blocks',
];

/** Pages editors create themselves, served at /<slug> and /fr/<slug>. */
export const CustomPageSchema = z.strictObject({
  title: text(40),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'use lowercase letters, numbers and dashes')
    .refine((v) => !RESERVED_SLUGS.includes(v), 'this address is already used by the site'),
  showInNav: z.boolean(),
  navOrder: z.number().int().min(0).max(999).optional(),
  /** Fill in for a service page: it is then linked from the services list and prepares the quote form (/contact?service=<slug>). */
  service: z
    .strictObject({
      name: text(60),
      summary: text(200),
      /** Same words as in the contact form. */
      needs: z.array(text(40)).min(1).max(9),
      occasion: optionalText(40),
    })
    .optional(),
  seo: SeoSchema,
  sections: z.array(SectionBlock).min(1, 'a page needs at least one section'),
});
export type CustomPage = z.infer<typeof CustomPageSchema>;

// ---------------------------------------------------------------------------
// Site settings
// ---------------------------------------------------------------------------

export const SocialSchema = z.strictObject({
  platform: z.enum(['youtube', 'instagram', 'linkedin', 'facebook', 'x']),
  /** Short text shown in the square button, e.g. "YT". */
  label: text(3),
  url: LinkSchema,
  placeholder: z.boolean().optional(),
});

export const SettingsSchema = z.strictObject({
  siteName: text(60),
  logo: ImageSchema,
  blurb: text(240),
  contact: z.strictObject({
    location: text(80),
    email: z.email(),
    phone: text(30),
    /** Leave empty to hide the line. */
    hours: optionalText(60),
  }),
  social: z.array(SocialSchema).max(6),
  nav: z.array(ButtonSchema).min(1).max(9),
  navCta: ButtonSchema,
  footer: z.strictObject({
    pagesTitle: text(30),
    links: z.array(ButtonSchema).max(12),
    servicesTitle: text(30),
    services: z.array(z.strictObject({ label: text(40), link: LinkSchema.optional() })).max(12),
    legalTitle: text(30),
    legal: z.array(z.strictObject({ label: text(40), link: LinkSchema.optional() })).max(8),
    copyrightName: text(60),
    copyrightSuffix: text(120),
    closingPrefix: text(60),
    closingHighlight: text(40),
    /** Newsletter strip shown above the footer on every page. */
    newsletter: z.strictObject({
      title: text(40),
      text: text(200),
      emailPlaceholder: text(40),
      subscribeLabel: text(30),
      subscribingLabel: text(30),
      subscribedText: text(120),
      errorText: text(160),
    }),
  }),
  seo: SeoSchema,
});
export type Settings = z.infer<typeof SettingsSchema>;

// ---------------------------------------------------------------------------
// Interface text: small labels, states and accessibility text used by components
// ---------------------------------------------------------------------------

export const UiStringsSchema = z.strictObject({
  languageName: text(20),
  switchToLabel: text(10),
  switchToAria: text(60),
  menuToggleAria: text(40),
  skipToContent: text(40),
  guideLauncher: text(24),
  guideOpen: text(60),
  statusCurrent: text(20),
  statusCompleted: text(20),
  targetTag: text(20),
  readTime: text(30).regex(/\{minutes\}/, 'must contain {minutes}'),
  socialNames: z.strictObject({
    youtube: text(30),
    instagram: text(30),
    linkedin: text(30),
    facebook: text(30),
    x: text(30),
  }),
});
export type UiStrings = z.infer<typeof UiStringsSchema>;

// ---------------------------------------------------------------------------
// Guide: the automatic assistant in the corner of every page. It answers only from this file and the
// pages of the site; it never invents an answer. What it cannot answer goes to the company by email.
// ---------------------------------------------------------------------------

export const REQUEST_KINDS = ['quote', 'question', 'service', 'callback'] as const;
const topicId = z.string().regex(/^[a-z0-9-]{2,30}$/, 'use lowercase letters, numbers and dashes');

export const GuideSchema = z
  .strictObject({
    name: text(40),
    status: text(60),
    closeLabel: text(40),
    restartLabel: text(30),
    welcome: text(200),
    inputPlaceholder: text(60),
    sendLabel: text(20),
    thinking: text(30),
    related: text(60),
    /** Under every answer: opens a message to the team with the question already written. */
    missedLabel: text(40),
    leaveText: text(160),
    foundText: text(240),
    /** {email} and {phone} become the company's own, as links. */
    notFoundText: text(300),
    unsureText: text(160),
    formLabels: z.strictObject({ quote: text(50), question: text(50), service: text(50), callback: text(50) }),
    /** Topics offered when the guide opens. */
    starters: z.array(topicId).min(2).max(8),
    topics: z
      .array(
        z.strictObject({
          id: topicId,
          question: text(70),
          /** Words and short phrases visitors use. No accents needed. */
          keywords: z.array(text(40)).min(1).max(40),
          answer: text(600),
          links: z.array(ButtonSchema).max(3),
          related: z.array(topicId).max(4),
          opens: z.enum(REQUEST_KINDS).optional(),
          /** Answered before other topics: "how much for a wedding" is first a question about the price. */
          first: z.boolean().optional(),
          /** Filled in for the visitor in the quote form: same words as the event planner and the contact form. */
          occasion: optionalText(40),
          service: optionalText(40),
        }),
      )
      .min(5)
      .max(120),
    request: z.strictObject({
      quoteTitle: text(50),
      questionTitle: text(50),
      serviceTitle: text(50),
      callbackTitle: text(50),
      occasion: text(50),
      occasionPrompt: text(30),
      other: text(30),
      date: text(30),
      datePlaceholder: text(50),
      place: text(30),
      placePlaceholder: text(50),
      services: text(60),
      name: text(30),
      email: text(30),
      phone: text(30),
      optional: text(20),
      time: text(50),
      timePlaceholder: text(50),
      message: text(50),
      questionLabel: text(50),
      serviceLabel: text(50),
      note: text(200),
      send: text(20),
      sending: text(20),
      cancel: text(20),
      success: text(200),
      error: text(200),
      requiredText: text(60),
      emailText: text(60),
    }),
  })
  .superRefine((g, ctx) => {
    const ids = new Set(g.topics.map((t) => t.id));
    if (ids.size !== g.topics.length) ctx.addIssue({ code: 'custom', path: ['topics'], message: 'two topics have the same id' });
    g.starters.forEach((id, i) => ids.has(id) || ctx.addIssue({ code: 'custom', path: ['starters', i], message: `no topic called "${id}"` }));
    g.topics.forEach((t, i) =>
      t.related.forEach((id, j) => ids.has(id) || ctx.addIssue({ code: 'custom', path: ['topics', i, 'related', j], message: `no topic called "${id}"` })),
    );
  });
export type Guide = z.infer<typeof GuideSchema>;

// ---------------------------------------------------------------------------
// Collections (one JSON file per item, per language)
// ---------------------------------------------------------------------------

const order = z.number().int().min(0).max(999);

export const ProjectSchema = z.strictObject({
  title: text(80),
  category: text(30),
  type: z.enum(['av', 'event', 'stream', 'doc']),
  status: z.enum(['current', 'past']),
  summary: text(220),
  tags: z.array(text(20)).max(4),
  image: ImageSchema,
  order,
  published: z.boolean().optional(),
  /** Not yet confirmed by the client; listed in PLACEHOLDERS.md. */
  placeholder: z.boolean().optional(),
});

export const NewsSchema = z.strictObject({
  title: text(120),
  /** Ready for /news/<slug> pages later; must match the file name. */
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'use lowercase letters, numbers and dashes'),
  category: z.string().regex(/^[a-z0-9-]+$/),
  date: z.iso.date({ message: 'must be a date like 2026-04-15' }),
  excerpt: optionalText(400),
  image: ImageSchema,
  featured: z.boolean().optional(),
  readMinutes: z.number().int().min(1).max(60).optional(),
  body: z.string().max(20000).optional(),
  published: z.boolean().optional(),
  /** Not yet confirmed by the client; listed in PLACEHOLDERS.md. */
  placeholder: z.boolean().optional(),
});

export const JobSchema = z.strictObject({
  title: text(80),
  employmentType: text(30),
  department: text(40),
  location: text(40),
  summary: text(240),
  order,
  open: z.boolean().optional(),
  /** Not yet confirmed by the client; listed in PLACEHOLDERS.md. */
  placeholder: z.boolean().optional(),
});

export const VideoSchema = z.strictObject({
  title: text(100),
  /** Optional until real links are available; cards link to the channel without it. */
  youtubeUrl: z
    .url()
    .regex(/youtube\.com|youtu\.be/, 'must be a YouTube link')
    .optional(),
  thumbnail: ImageSchema,
  duration: z.string().regex(/^\d{1,2}(:\d{2}){1,2}$/, 'must look like 12:34'),
  date: z.iso.date({ message: 'must be a date like 2026-04-15' }),
  /** "manual" today; "youtube-api" is reserved for automatic fetching later. */
  source: z.enum(['manual', 'youtube-api']).optional(),
  published: z.boolean().optional(),
  /** Not yet confirmed by the client; listed in PLACEHOLDERS.md. */
  placeholder: z.boolean().optional(),
});

export const TeamSchema = z.strictObject({
  name: text(60),
  role: text(60),
  photo: ImageSchema,
  order,
  /** Not yet confirmed by the client; listed in PLACEHOLDERS.md. */
  placeholder: z.boolean().optional(),
});

export const COLLECTIONS = {
  projects: ProjectSchema,
  news: NewsSchema,
  jobs: JobSchema,
  videos: VideoSchema,
  team: TeamSchema,
} as const;
export type CollectionName = keyof typeof COLLECTIONS;

export type Project = z.infer<typeof ProjectSchema> & { slug: string };
export type NewsItem = z.infer<typeof NewsSchema>;
export type Job = z.infer<typeof JobSchema> & { slug: string };
export type Video = z.infer<typeof VideoSchema> & { slug: string };
export type TeamMember = z.infer<typeof TeamSchema> & { slug: string };

// ---------------------------------------------------------------------------
// Cross-file rules (checked by the validator after each file passes)
// ---------------------------------------------------------------------------

/** Plain-English names for block types, used in error messages and the CMS. */
export const BLOCK_LABELS: Record<SectionType, string> = {
  hero: 'Hero',
  pageHeader: 'Page header',
  richText: 'Text',
  quote: 'Quote',
  cardGrid: 'Card grid',
  statsBand: 'Stats',
  textImage: 'Text + image',
  gallery: 'Gallery',
  video: 'Video',
  partners: 'Partners',
  callToAction: 'Call to action',
  form: 'Form',
  projectsGrid: 'Projects grid',
  latestWork: 'Latest work',
  newsFeed: 'News feed',
  jobsList: 'Jobs list',
  videoGrid: 'Video grid',
  teamGrid: 'Team grid',
  coverage: 'Event planner (occasions and services)',
  filmStrip: 'Moving film (events and services)',
  filmography: 'Films and awards',
  cinema: 'Film (own player)',
  formats: 'One shoot, every screen',
  gradeSlider: 'Before / after colour slider',
  serviceHero: 'Service page header',
  runSheet: 'Day told scene by scene',
  switcher: 'Camera switcher (live)',
  lightDesk: 'Light and sound desk',
  cutRoom: 'Edit table',
  detailList: 'List of details',
  faq: 'Questions and answers',
  serviceLinks: 'Links to the service pages',
};
