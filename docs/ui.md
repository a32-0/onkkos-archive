# The screens, their routes and their links

The screens build what the frames draw
([BR-33](business-rules.md#br-33--the-build-looks-exactly-like-the-frames)),
at 390 px in the "App flows" section of the design file, and follow the width
classes of
[BR-39](business-rules.md#br-39--wider-than-the-frames-the-layout-follows-width-classes)
above it. [`cetus.md`](cetus.md) says why the system looks as it does. This
page is the structure under the screens: where each part lives, every route
with its spec and its frames, the rules that decide where a link goes, and
how much a screen shows.

## Where things live

- `src/app/`: the routes. A page reads the screen, asks `domain/` for the
  answer and hands it to a screen. A page holds no words.
- `src/screens/`: one folder per spec, the composition of `ui/` parts for it,
  and the view functions that turn the domain's values into rows.
- `src/ui/`: the Cetus design system, each component with its styles and its
  stories (plan part 3).
- `src/content/`: every word the player reads, as typed modules. A string with
  a value in it is a function.
- `src/routes.ts`: every address inside the app, built in one place.

## The routes

| Route                                     | Screen                                                                                                                                       | Spec   | Frames                                                                       |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------- |
| `/`                                       | The splash, outside the shell                                                                                                                | 01     | `661:4307` Start                                                             |
| `/connect`                                | The id form; it reads the profile before keeping the id, then goes where BR-03 says; on the demo, the two demos and the card to the download | 02     | `661:4354` Onboarding, `675:5392` Loading, `662:6943` Error, `764:4753` Demo |
| `/connect/find-your-id`                   | Where the gid cookie is, per browser, with a screenshot of each; More help on `/connect` opens it                                            | 02     | `895:5723` Find your ID                                                      |
| `/features`                               | Where to start: Catch up or Search                                                                                                           | 03     | `661:4591` Where to start                                                    |
| `/catch-up`                               | Catch up, the update picker, with no month kept; What's new once `wf_since` holds one                                                        | 05, 06 | `662:4709` Catch up, `662:4885` What's new and their states                  |
| `/catch-up/{category}`                    | What a category brought from the month on, under the top bar                                                                                 | 06     | `662:5040` What's new>Warframes                                              |
| `/catch-up/updates`                       | Every update, with Catch up's search; opened from What's new or from the map                                                                 | 06     | `662:6072` What's new>Updates                                                |
| `/system?system=&place=`                  | The Star Chart: a place, what it holds for this player, its mastery and the update card                                                      | 07     | `662:5177` Star Chart, `662:6188` Star Chart — Viewport                      |
| `/system/{category}?system=&place=&view=` | What a category holds at the place, by lens (To get, Mastered, New)                                                                          | 07     | `662:6837` Star Chart>Warframes and its states                               |
| `/system/places`                          | The place list, with the switch between Origin and Tau                                                                                       |
| `/goals`                                  | Search: the search and the goals offered                                                                                                     | 08     | `662:4811` Search and its states                                             |
| `/search?q=&type=&state=&reach=&vaulted=` | The advanced search: a term and filters over the whole catalog                                                                               | 12     | `1404:8281` Search, `753:5217` Filtered, `753:5317` No match                 |
| `/item?name=&from=&view=`                 | The one item page, Overview or Step by step (`view=steps`), for anything the catalog holds                                                   | 09, 10 | `662:5503` Item>Overview, `677:7827` Item>Step by step and their states      |
| `/profile?from=`                          | Who is connected, the settings, Disconnect and its sheet                                                                                     | 04     | `662:4642` Profile, `1404:8096` Profile — Disconnect                         |
| `/api/profile/[accountId]`                | The proxy: the profile's display and the raw payload, as JSON                                                                                | 11     |                                                                              |
| `/api/search?q=`                          | Search's eight suggestions                                                                                                                   | 08     |                                                                              |

`/`, `/connect`, `/connect/find-your-id` and `/features` render outside the shell. Every other screen
sits inside it: the header with the player chip on a tab's root, the top bar
on every page under a tab, and the three tabs (spec 04). A profile that cannot
be read sends the player to `/connect` with the band for its reason
([BR-38](business-rules.md#br-38--loading-and-errors-happen-on-the-id-form)).
The first time the shell opens, the first tour points at the three tabs and
the player chip, from `1426:401` to `1426:653` (spec 04).

The routes are the same in the app on a player's machine (spec 13), which
adds only **Desktop — Starting** (`886:5808`) and **Desktop — Can't start**
(`764:5389`), drawn by its main process before the server answers.

## Which tab, and where Back goes

A page under a tab learns where it was opened from through its address
(`from=`), so the tab the player came from stays lit while they read it. Back
is the browser's back and returns to the screen the player came from, where
they were on it. When nothing in the app came before the page, Back goes to
the screen above it: a category to its menu, Updates to where it was opened,
the lists to the map, Profile and an item to the root of their tab, the
advanced search to Search (spec 04).

## Where a link goes

- **A goal opens the steps of what it names**
  ([BR-37](business-rules.md#br-37--a-goal-opens-the-steps-of-what-it-names)):
  an item or a quest opens `/item` on Step by step, a place opens the map on
  it.
- **An item beyond reach opens on Step by step**
  ([BR-62](business-rules.md#br-62--a-search-shows-everything-and-says-the-gap)),
  so the first thing the player reads is the prerequisite in the way.
- **Our page before the wiki**
  ([BR-30](business-rules.md#br-30--a-thing-we-curate-links-to-our-page-not-the-wiki)).
  Anything the catalog holds links to its own `/item` page, and every
  component of a recipe opens its own page
  ([BR-67](business-rules.md#br-67--every-component-opens-its-own-page)).
  `isCatalogued()` decides, once per plan, and never for the item the page
  already shows.
- **The wiki for the rest**: quests, places, bosses, vendors and anything the
  app does not answer link to `wiki.warframe.com`. An item's or a resource's
  wiki link ends in `#Acquisition`, since the app's question is always where
  to get it; a quest's link comes from the narrative spine and has no anchor.
- **Two words for the two kinds of link**
  ([BR-30](business-rules.md#br-30--a-thing-we-curate-links-to-our-page-not-the-wiki)):
  **Archive →** opens our page, **Wiki ↗** opens the wiki in a new tab. The
  item's hero closes its description with **Wiki ↗** (BR-97).
- **One link to `warframe.com`**, on `/connect`: the site to log in at, where
  the player reads their id from the `gid` cookie (spec 02).
- **One link to GitHub**, on the demo's `/connect`: **Download the app** opens
  the latest release in a new tab, which lists the Windows installer and the
  Linux AppImage.

## What the player answers, and where it is kept

The app asks only what it cannot read.

| Answer                                      | Kept in                                             | Read by                                                 |
| ------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------- |
| The account id                              | the `wf_account` cookie, a year, out of scripts     | the server                                              |
| The month the player counts from            | the `wf_since` cookie, as `YYYY-MM`                 | the server                                              |
| The last place opened                       | the `wf_place` cookie, as `{system}/{place}`        | the server, and `proxy.ts`, which opens `/system` at it |
| Whether Onkko speaks                        | the `wf_onkko` cookie, a year (BR-64)               | the server                                              |
| Whether Performance mode is on              | the `wf_performance` cookie, a year (BR-95)         | the server                                              |
| The version whose notice was closed         | the `wf_news` cookie, a year (BR-93)                | the server                                              |
| The last twenty reads whose toast was shown | `wf_toasts` in `localStorage` (BR-70)               | the browser                                             |
| The view and the folded rows of each item   | `wf_items` in `localStorage`, the last 100 (BR-101) | the browser                                             |
| The first tour was seen                     | the `wf_tour` cookie, a year (T-45)                 | the server                                              |

`since` is a cookie because the server needs it while it renders
Catch up, What's new and the map's update card.

## How much a screen shows

Two things set it, and neither blocks the player.

**When they stopped playing.** `wf_since` sets how much What's new holds: the
last update brings a handful of items, six years back brings hundreds. With
no month, Catch up asks for one, and the map counts from the newest update
(BR-11).
A player who has not reached Venus is never asked (BR-03): they have no month
to measure from.

**What they can reach**
([BR-59](business-rules.md#br-59--what-the-player-can-reach)). Read from the
profile, never inferred, with one treatment per context:

- Exploring hides and counts. The map lists the places in reach
  ([BR-60](business-rules.md#br-60--the-map-lists-the-places-in-reach)), and a
  group shows what is in reach and counts the rest on one More line
  ([BR-61](business-rules.md#br-61--a-group-shows-what-is-in-reach-and-counts-the-rest)).
- A search shows everything and says the gap
  ([BR-62](business-rules.md#br-62--a-search-shows-everything-and-says-the-gap)),
  closest name first. On the advanced search, a filter narrows and never hides
  why ([BR-68](business-rules.md#br-68--a-filter-narrows-and-never-hides-why)).
- A plan dims and never hides
  ([BR-63](business-rules.md#br-63--a-plan-dims-what-waits-on-an-unmet-prerequisite)).

## The states of a step

Every row of Step by step is in one of three states, the same on every item
(spec 10):

| State     | Means                                                       | Treatment                                                          |
| --------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| Open      | A step to read or to do                                     | Full contrast, its detail and the wiki's passage under it          |
| Collapsed | The player folded it                                        | The title and a chevron pointing down; kept for that item (BR-101) |
| Locked    | It waits on a prerequisite the profile proves unmet (BR-63) | Half opacity, open and readable, never hidden                      |

What the profile already proves is not a state: a quest the profile confirms
is left out of Prerequisites
([BR-28](business-rules.md#br-28--prerequisites-are-followed-to-the-root)).
An item has its own vocabulary, the hero's states of
[BR-17](business-rules.md#br-17--the-hero-card-shows-the-items-state-for-this-player):
Rank, Mastered, Not obtained and Not obtained Prime, or none when the profile
carries no `XPInfo`. [`system.md`](system.md) has the states of a place and a
quest.

## What moves

Under [BR-95](business-rules.md#br-95--motion-says-what-changed-and-stops-when-asked).
A screen opened by its address, or the first one after a start, does not
animate its entrance.

| What                    | How it moves                                                                                                                    | How long                 | Where in code                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ----------------------------------- |
| Choosing a place        | Its sphere leaves the row and grows into the Star Chart's; the list fades and the screen's parts rise one after the other       | 520 ms, the list 200 ms  | `screens/map/Landing.tsx`           |
| Choosing a system       | The spheres of its places grow into their rows                                                                                  | 320 ms                   | `screens/map/PlaceList.tsx`         |
| The planet              | Its surface turns; its light and its atmosphere stay still                                                                      | 48 s a turn              | `ui/Orb`, `ui/PlaceOverview`        |
| The ring and its count  | The ring draws itself and the number counts with it                                                                             | 700 ms                   | `ui/motion.ts`                      |
| Mastery Rank's square   | The same, in Profile and in the Mastery Rank goal                                                                               | 800 ms                   | `screens/shell/Drawn.tsx`           |
| A screen                | It rises 6 px as it appears                                                                                                     | 220 ms                   | `screens/shell/Main.tsx`            |
| The tab bar             | The red rule slides to the tab as it is pressed, without waiting for the screen; the next screen's bar goes on from where it is | 260 ms                   | `ui/TabBar`                         |
| The first tour          | Its light, its card and the card's pointer slide to what the next step names                                                    | 320 ms                   | `screens/shell/Tour.tsx`            |
| A bottom sheet          | It comes up, goes down, or returns after a short drag; the scrim follows it                                                     | 460 ms, 280 ms, 320 ms   | `ui/Sheet`                          |
| A button, a card, a row | It gives a little under the finger                                                                                              | 120 ms down, 160 ms back | `ui/motion.module.css`, `ui/Button` |
| The notice of an update | As an unlock: its icon, its ring, its glow, its words                                                                           | 1.9 s in all             | `ui/AppUpdated`, `ui/Unlock`        |
| An unlock               | Its icon lights up, its ring closes, its glow rises and its words follow, once                                                  | 1.9 s in all             | `ui/Unlock`                         |
| A checkbox              | Its tick draws itself                                                                                                           | 240 ms                   | `ui/Checkbox`                       |
| A switch                | Its knob slides and its track fills or empties                                                                                  | 160 ms                   | `ui/Switch`                         |

The sphere's journey is a copy of it over the new screen: `journey.ts` keeps
the row's sphere and a picture of the list when the player presses, and
`Landing` uses them when the Star Chart appears.

Every `Orb` wears the same relief, unless Performance mode is on, `src/ui/Orb/relief.webp`: 512 × 256 px of
noise in black and white with transparency, which repeats from left to right
so it can turn with no seam. Its colour stays the system's or the place's.

At rest only the planet's turn costs anything: about 3% of one core on the
owner's machine, 2026-12-25. Still, the relief of 31 spheres in Locations
measured 0%, and no difference while scrolling.

## One item page

`/item` renders every item and collectible, wherever it is reached from, so
an item's answer is the same from the map, What's new, Search or the advanced
search. The Overview is Step by step in short form (`overviewOf()`), so the two
never disagree. [`step-by-step.md`](step-by-step.md) and
[`scenario-guidelines.md`](scenario-guidelines.md) have the detail.

## Images

Item art comes from `cdn.warframestat.us`, place orbs and the game's icons
from the wiki, and the update art from DE. Plain `<img>` is used for each on
purpose, so nothing is proxied or rehosted through the app. A thing with no
art shows its name and an empty square on the drawn ground, never a broken
image ([BR-18](business-rules.md#br-18--every-image-sits-on-the-drawn-ground)).
