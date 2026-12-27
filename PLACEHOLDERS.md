# Placeholders to replace before launch

Since 26 Dec 2026 every visible word comes from the client's own
"Na level Empire – Company Overview" (Word file sent by Jacques), plus the
phone and email he gave. Everything the overview does not confirm is HIDDEN
from visitors (not shown as fake) and listed here. Last reviewed: 26 Dec 2026.

## Hidden until the client confirms or sends them

| What | Where it waits | To show it again |
| --- | --- | --- |
| 9 projects from the prototype (United Way, CAMH, City of Toronto, Humber, TDSB, George Brown, credit union…), all unconfirmed | `src/content/projects/{en,fr}/*.json` (`published: false`); the Projects page became **Services** (/services) | Real projects with photos; then add a `projectsGrid` section to a page and set `published: true` |
| 6 news stories (invented dates) | `src/content/news/…` (`published: false`); News page removed | Real stories; bring back a News page |
| 8 videos without links + YouTube channel @nalevelempiremedia (unconfirmed) | `src/content/videos/…` (`published: false`); Media Hub page removed | Real YouTube links |
| 8 job openings (invented) | `src/content/jobs/…` (`open: false`); Careers now invites people through the contact form | Real openings; add the `jobsList` section back to Careers |
| Team cards (job titles only); only Elvis Tanwie is named, on About | `src/content/team/…` (not shown) | Names, roles and photos of the department leads |
| Partners list, revenue/hire/B Corp targets, "25% of profits", "Founding Charter" quote | removed | The overview says "a significant portion of our profits will be reinvested" (shown on Social Impact) |
| Business hours | `settings/{en,fr}/site.json` → contact.hours (empty = hidden) | Hours, if the client wants them shown |
| Social media links | `settings/{en,fr}/site.json` → social (empty = hidden) | Profile links when the accounts exist (none yet, 26 Dec) |
| Legal pages (privacy, terms) | footer column shows contact details instead | Privacy policy when one is written |
| Founder photo | About → Leadership uses a camera-operator stock photo | Photo of Elvis Tanwie |

## Contact and forms

| What | Where | Action |
| --- | --- | --- |
| Shown email nalevel001@gmail.com and phone +1 (437) 551-3155 (given by Jacques, 26 Dec) | `settings/{en,fr}/site.json` → contact | Done |
| **Forms still deliver to levelempiremedia@gmail.com** (Web3Forms key from the prototype) | `src/site.config.ts` → forms.web3formsAccessKey | Create a Web3Forms key with nalevel001@gmail.com and paste it in (`docs/forms-and-email.md`, section 3) |

## Images and media

| What | Where | Action |
| --- | --- | --- |
| Logo: the Readdy-hosted file no longer loads and no copy exists. The site shows the "NL" monogram + name in the brand fonts instead (src/components/ui/BrandMark.tsx) | `settings/{en,fr}/site.json` → logo | Send the logo file (PNG or SVG); upload it with the image button and it replaces the stand-in automatically |
| All photos are licence-free Pexels stock photos (none used on another studio site) | every `image`, `reel` field | Replace with the company's own photos as they arrive |

## Language

| What | Where | Action |
| --- | --- | --- |
| French text is a careful translation of the overview, not reviewed by a fluent speaker | every `.../fr/...` file | Review by a francophone |
| Brand written "Na level Empire", as in the client's overview (the prototype said "Na Level Empire Media") | settings → siteName, logo alt | Confirm with the client |
