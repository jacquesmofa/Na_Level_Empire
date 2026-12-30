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
| Founding: "founded in Cameroon in 2011, based in Toronto today" (CEO profile). The overview said "in Toronto, established in 2011" | Home, About, Founder | Confirm |

## Service pages (30 Dec 2026)
- ❓ Elvis to read the four pages once (Weddings, Conferences and Live Streaming, Sound and Lighting, Event Filming). They use only confirmed services, but he should confirm: outdoor sound, using a venue's own sound system, webinars without an audience, editing footage filmed by the client.
- Free stock approved by the owner (30 Dec 2026) for wedding photos and event films; chosen on Pexels, not used on any other studio site, files still to be brought into `public/media/`:
  - Wedding photos: 8063149 (speech), 15964954 (dance at night), 8815291 (vows), 33006935 (Sikh), 5096260 (Vietnamese), 35516036 (African arrival), 17607847 (Nepali), 34538722 (father's dance), 29891286 (cake), 11360201 (first dance), 13434438 (party), 37008377 (Ghanaian bride).
  - Films, one short silent reel per page. Streaming: 5028976, 2842988, 34917491. Sound and light: 7087627, 39472135. Event filming: 19070096, 2317031, 12991848. Weddings: 20155165, 30580894, 19366395.
  - Never describe stock as the company's own work: "See Real Weddings" keeps leading to the real photos in the gallery.
