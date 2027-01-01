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
| Trailer credits | Home and /work: Bad Angel, Two Ways, Heart Beats in Exile | Confirm the permission to show them: Godwin Nganah (Bad Angel), Desiree Sangha Production (Two Ways; the poster logo spells it "Sanga"), Kiyoh Belinda (Heart Beats in Exile), and KAF Production for The Decision poster |
| Content creation page | /content-creation | The CEO to confirm the six offers and the way AI is described |
| Film posters or stills (Chasing Tails, Night in the Grass Field, Between the Mortar and the Camera) | These three are shown as title cards without a picture | Posters or stills, plus release years for the films without one |
| Second batch received 28 Dec 2026 (evening): Bad Angel trailer, Heart Beats in Exile teaser, posters of Ride My Wrongs and The Decision, TIFF red carpet photo, sound studio photo | /work, home, /gallery, /content-creation | Tell us who is in the two photos, to name them in the description |
| Which 13 international awards | Films & Awards lists the 4 named in the CEO profile | Full list if the client wants it |

## Contact and forms

| What | Where | Action |
| --- | --- | --- |
| Shown email nalevel001@gmail.com and phone +1 (437) 551-3155 (given by Jacques, 26 Dec) | `settings/{en,fr}/site.json` → contact | Done |
| Forms deliver to nalevel001@gmail.com (Web3Forms key created by the client, 26 Dec 2026) | `src/site.config.ts` → forms.web3formsAccessKey | Done |
- Automatic guide: these answers say "not published yet" until the client confirms them: opening hours, street address, social media, deposit and cancellation terms, list of rental equipment, event photography as a service. Update both `src/content/assistant/*/guide.json` files.
- Moving film: the Birthdays, Galas, Community, Documentary and Promotional video frames use the company's nearest real photo. Better pictures of those events are welcome. Equipment rental uses a stock photo.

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
| Founding year and place: Toronto, 2023 (confirmed by Jacques, 31 Dec 2026). Earlier notes said Cameroon 2011 and Toronto 2003. | Home guide, About, Founder, Google data | Done |

## Service pages (30 Dec 2026)
- ❓ Elvis to read the four pages once (Weddings, Conferences and Live Streaming, Sound and Lighting, Event Filming). They use only confirmed services, but he should confirm: outdoor sound, using a venue's own sound system, webinars without an audience, editing footage filmed by the client.
- Free stock from Pexels, approved by the owner (30 Dec 2026). Not used on any other studio site; replace with Na Level's own pictures and films as they arrive:
  - `/weddings`, scenes 4 and 5: 8063149, 15964954. "Every family has its own way": 8815291, 37008377, 33006935, 5096260, 35516036, 17607847, 34538722, 29891286 (the wedding party in the park is Na Level's own).
  - Films in `public/media/`: `reel-weddings.mp4` (clip 30580894, photos 11360201 and 13434438), `reel-live-streaming.mp4` (5028976, 2842988, 34917491), `reel-sound-and-lighting.mp4` (7087627, 39472135), `reel-event-filming.mp4` (19070096, 2317031, 12991848).
  - Page wording stays neutral about every photo: no label, no note to visitors (owner decision, 30 Dec 2026). The wedding page button now reads "See the Photos" and opens the gallery.

## Founder profile, second document (31 Dec 2026)
- PMP: he has a certificate number (confirmed 31 Dec 2026). Keep it on file, never on the site.
- Studies: master’s level in film (31 Dec 2026). ❓ School, and whether the degree is finished; then the page can name it.
- The other nine awards will be listed later, mostly from Cameroon (31 Dec 2026). Four verifiable ones are shown. Label changed from "International awards" to "Awards, at home and abroad", because some are Cameroonian.
- ❓ List of the "more than 16 international networks" that showed Bad Angel, and of the 50+ projects, to keep on file.
- Portrait in a suit received 31 Dec 2026 (`founder/ceo.webp`); the earlier photo is now in the gallery on his page.
