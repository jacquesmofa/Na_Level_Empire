# Placeholders to replace before launch

Since 26 Dec 2026 every visible word comes from the client's own
"Na level Empire – Company Overview" and "Elvis Tanwie CEO Profile" (Word files sent by Jacques), plus the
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
| Received 28 Dec 2026: 71 of the client’s photos, 2 films and 3 posters are in place (7 albums on /gallery) | `public/images/photos/`, `public/media/` | Confirm the album names, places and dates (taken from the folder names and the camera dates), and that the people shown agree to be on the site |
| Trailer credits | Two Ways trailer, home and /work | Confirm the permission of Desiree Sonya Production to show the trailer |
| Content creation page | /content-creation | The CEO to confirm the six offers and the way AI is described |
| Film posters or stills (Bad Angel, Ride My Wrongs, The Decision, Chasing Tails, Night in the Grass Field, Two Ways) | Films are shown as title cards without pictures | Stills, plus release years for the four films without one |
| Which 13 international awards | Films & Awards lists the 4 named in the CEO profile | Full list if the client wants it |

## Contact and forms

| What | Where | Action |
| --- | --- | --- |
| Shown email nalevel001@gmail.com and phone +1 (437) 551-3155 (given by Jacques, 26 Dec) | `settings/{en,fr}/site.json` → contact | Done |
| Forms deliver to nalevel001@gmail.com (Web3Forms key created by the client, 26 Dec 2026) | `src/site.config.ts` → forms.web3formsAccessKey | Done |

## Images and media

| What | Where | Action |
| --- | --- | --- |
| Logo: real file received 27 Dec 2026 | `public/images/brand/` (nle-logo-full, nle-crest cut from it) | Done |
| A few licence-free Pexels stock photos remain: Birthdays (event planner), “Reach People Who Cannot Attend” and “Do It Yourself” (service cards) | home.json, projects.json | A birthday, a live-streaming desk and the rental equipment, photographed by the company |

## Language

| What | Where | Action |
| --- | --- | --- |
| French text is a careful translation of the overview, not reviewed by a fluent speaker | every `.../fr/...` file | Review by a francophone |
| Company name "Na Level Empire Media" (short: Na Level Empire), as in the CEO profile of 27 Dec 2026. The older overview wrote "Na level Empire" | settings → siteName, logo alt | Done; confirm if in doubt |
| Founding: "founded in Cameroon in 2011, based in Toronto today" (CEO profile). The overview said "in Toronto, established in 2011" | Home, About, Founder | Confirm |
