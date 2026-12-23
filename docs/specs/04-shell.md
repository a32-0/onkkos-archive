# 04 · Shell

What stays around every screen once onboarding ends: the header on a tab's
root, the top bar on every page under it, the tab bar with the app's three
sections, and the Profile page, which shows who is connected and when their
profile will be read again, and lets them disconnect.

## Frames

- [`662:5177` Star Chart](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=662-5177) and [`662:6188` Star Chart — Viewport](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=662-6188): the header
  and the tab bar as they sit on a tab's root; the viewport shows the content
  running up to the tab bar, with no gap.
- [`662:6837` Star Chart>Warframes](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=662-6837): the top bar on a page under a tab, with
  no tab bar under it.
- [`662:4642` Profile](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=662-4642): the Profile page.
- [`1004:7696` Profile — Mastery Rank](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1004-7696): Profile with the way to the
  next rank (BR-77), and its states
  [`1009:7351` Profile — Mastery Rank — Many to rank](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-7351),
  [`1009:7440` — Nothing to rank](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-7440), [`1009:7526` — Test ready](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-7526) and
  [`1009:7612` — Highest rank](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-7612).
- [`943:5889` Profile — Stale read](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=943-5889): Profile after a later read failed (BR-69).
- [`943:6079` Toast — Updated](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=943-6079) and [`943:6161` Toast — Connected](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=943-6161): the toast after a read that worked (BR-70); [`953:6536` Where to start — Connected for the first time](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=953-6536) draws Connected where Connect lands.
- [`679:4734` Catch up — From Where to start](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=679-4734): the header with no tab bar,
  during onboarding.

## Rules

- [BR-06](../business-rules.md#br-06--the-player-menu): the player menu.
- [BR-07](../business-rules.md#br-07--one-profile-read-per-twelve-hours):
  the read cycle in the menu's footer.
- [BR-69](../business-rules.md#br-69--a-later-read-that-fails-keeps-the-player-in-place),
  [BR-70](../business-rules.md#br-70--a-read-that-worked-says-so-once) and
  [BR-71](../business-rules.md#br-71--every-wait-longer-than-a-moment-shows-the-quill):
  a failed read, a read that worked, and every wait.
- [BR-39](../business-rules.md#br-39--wider-than-the-frames-the-layout-follows-width-classes):
  the app is never wider than 600 px.
- [BR-41](../business-rules.md#br-41--catch-up-has-two-entrances): Catch up
  shows the tab bar only when reached from its tab.
- [BR-42](../business-rules.md#br-42--the-placeholder-circles-are-the-games-icons):
  the tab bar's icons.
- Thread `1929710840`: no tab bar during onboarding.

## Where the shell shows

| Screen                                                      | Header        | Tab bar |
| ----------------------------------------------------------- | ------------- | ------- |
| `/`, `/connect`, `/features`                                | Wordmark only | No      |
| Catch up and its What's new, from Where to start (`?step=`) | With the chip | No      |
| Catch up and its What's new, from the Catch up tab          | With the chip | Yes     |
| The map, Search                                             | With the chip | Yes     |
| A page under a tab: a category, an item, a place            | Top bar       | No      |
| The Mastery Rank goal (`/goals/rank`)                       | Top bar       | No      |
| Profile                                                     | Top bar       | No      |

## The parts

### Header

The wordmark at the left, and at the right the **player chip**: the avatar
square and the display name on a card of `--surface`, `--space-4` inside it,
with `--radius-m` corners, and a chevron pointing forward after the name
(2026-10-22 and 2026-10-23, on `306:1099`). A
thin red rule runs under the header.
The chip opens Profile. The wordmark opens the Star Chart, the app's home, as
its tab does (BR-46). The header shows on a
tab's root only.

### Top bar

Every page under a tab opens under a top bar as tall as the header (65 px),
on the same ground and over the same red rule: a round back button and the
page's title in the display face. Back is the browser's back: it returns to
the screen the player came from, where they were on it.
When nothing in the app came before the page, it goes to the screen above
it instead: a category to its menu, Updates to where it was opened, the place
and system lists to the map and to the place list, Profile and an item to the
root of the tab they were opened from (T-27b).

### Tab bar

Three tabs, in this order: **Star Chart** (the map), **Catch up** (the update
picker), **Search** (`/goals`). Each is an icon over its label. The active tab
is raised on a lighter surface with a red rule along its top. The content
above it runs up to it, with no gap. It shows on a tab's
root only: a page with a back button has no tab bar, since Back is its way
out. A tab, its page's title, its window title and its step in the tour carry
one name: **Star Chart**, **Catch up**, **Search**. Under Catch up, the update
picker is titled Catch up and the list of what came out is titled What's
new, since they are two pages; the item's view is **Overview** and **Step
by step**. The words of each are in the glossary of the
constitution.

Which tab is active:

| Screen                         | Active tab                           |
| ------------------------------ | ------------------------------------ |
| The map                        | Star Chart                           |
| `/catch-up` and its What's new | Catch up                             |
| `/goals`                       | Search                               |
| `/goals/rank`                  | Search                               |
| `/item`, a category, Profile   | The tab of the screen that opened it |

A page under a tab learns where it was opened from through its link, so the
tab the player came from stays lit while they read it.

### The tab bar's icons

Material Symbols Rounded, the interface's icon set, drawn in the frames on
2026-10-06: **Star Chart** `explore`, **Catch up** `hourglass`, **Search** `search` (a flag and the name
Plan until 2026-12-19).
The Design System page holds them as `Icon` components.

### Profile

A page of its own under the top bar, titled **Profile** (`662:4642`). It
replaced the player menu, a full-screen sheet:

1. The display name in the display face, then "Mastery Rank {n}" in
   `Kicker/Strong` and the rank's title in `Kicker`, side by side, both in
   `--ink` ("Silver Disciple"; a Legendary rank shows its
   title alone), then the `Rank overview` (BR-77) with `Link=Yes`: the
   player's glyph in the square and the share of the way to the next rank,
   which together open the goal (`/goals/rank`). Its line, in `--link`, is
   the call: "See the way", or "See the test" with a full
   bar. No chips and no empty state: what to rank, and the test, are the
   goal's and Search's. The highest rank reads
   "The highest rank there is", opens nothing and has no empty state. A profile with no `XPInfo` keeps the avatar square, the name
   and the rank as `662:4642` draws them.
2. **Settings**: a divider, then the settings as a grouped list, one row
   each: **Zoom** (100%, 115%, 130%; the app
   alone, BR-92), **Planet textures** and **Animations** (On, Off; BR-95),
   **Onkko's phrases** (On, Off) and
   **Tutorial** (Reset, a button 200 px wide). Onkko's phrases shows once the
   player has reached Cetus (BR-64). A Language row was shown disabled until
   2026-12-19; it is hidden until the app has a second language. Tutorial's Reset shows the first tour again: it forgets `wf_tour` and
   opens the map, where the tour starts (T-45).
3. **About** (`819:48` Profile — App, `913:5958` — Installs on restart): a divider, then three
   rows: **Version**, the app's version in `--ink-muted`, and **Updates**, a
   **Check** button 200 px wide that asks GitHub Releases at once (spec 13,
   "Updates"), and **Ideas and bugs**, the last, with the link **Share feedback ↗**
   (BR-99). The demo site shows the last alone ([`1478:9324` Profile — Demo site](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1478-9324)). The version comes from the main
   process (`WF_APP_VERSION`, `appVersion()`). Check's states are spec 13's
   "Updates".
4. At the foot, the read cycle in an `Alert`, Informative: "Data is read every
   **12 hours**. Last read: **{age}**. Next: **{h:mm AM}**." The time
   is the player's own, from the system's time zone, which only the browser
   knows, so the line is written once the page has loaded and never in UTC
   (`useLocalTime()` in `read-cycle.ts`).
5. Under it, **Disconnect**, a red button across the width. It asks first, in a
   bottom sheet (BR-94, [`1404:8096` Profile — Disconnect — Sheet](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1404-8096)):
   "Disconnect?", "This device will forget your ID. Next time you'll need to paste
   it again. Your Warframe account isn't touched.", a red **Disconnect** and
   **Cancel**, which has the focus. Cancel and every way out of a
   sheet close it. Its
   Disconnect forgets `wf_account`, `wf_since` and `wf_onkko` and opens `/connect`
   with an empty field.

After a later read failed, the read cycle gives way to the Warning alert, in the
same place over Disconnect, with BR-69's words: the age of the data shown and the
time of the next try (`943:5889`).

### The toast

`Toast` floats 12 px under the header or the top bar, across the column, over
the screen (`943:6079`, `943:6161`). It is the Success state of
[`947:159` Alert](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=947-159),
and says BR-70's words: **Connected** on the first screen after Connect,
**Updated** on the first screen shown in the minute after DE was read again. The minute matters because the read often
happens on a screen that only redirects: the desktop app opens `/system`, which
reads and sends the player on to their place, so the screen they see finds the
read already stored. It is a polite status for screen readers, leaves after six
seconds (held while the pointer or the focus is on it) or on a tap, and each
read shows it once, reopening the app included: the browser keeps the last
twenty it has shown (`wf_toasts`), and **Connected** counts for its read too. Connect leaves a one-minute `wf_toast` cookie that the screen reads and
the toast clears. It is a popover, over everything on the screen, except when it
arrives with a sheet or the tour open: then it is drawn in the page, so their
shade covers it.

### Alert

In Figma there is one component, [`947:159`
Alert](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=947-159),
with a State and a Message; every message the app shows is an example in
[`956:6488` Alert —
Examples](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=956-6488)
(until then the id form's messages and the toast were components of their own).
`Alert` is one message in one of four states, each its own ground, ink and
Material Symbols icon at 18 px: **Informative** (`info`), **Success**
(`check-circle`), **Warning** (`warning`) and **Error** (`error`). The text is
Inter regular, `Body/Default`, bold only for the figures of the read cycle.
Each ink reaches about 7:1 on its ground (WCAG AAA for text, and well over the
3:1 an icon needs). Informative is a standing note on the page, so it is the
one on a dark ground, `--alert-info`, with its text in `--alert-info-ink` and
its icon in `--alert-info-icon`; it sits with the cards and still reads as a
message (owner, 2026-12-23). Error is a screen-reader alert, Success and
Warning are a polite status, and Informative is plain text with no role. Error carries BR-38's messages on the id
form, Warning BR-69's in Profile, Success the toast, and Informative the read
cycle in Profile (BR-07) and the gilded note on the Mastery Rank goal (BR-76).

### The wait

Frame [`1394:8202` Wait — Between two screens](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1394-8202).

Every link and every form that sends the player on shows the loading screen
(`LoadingCard`, spec 02's Loading) once the wait passes 400 ms (BR-71). The
page stays as it was underneath. Links go through the shell's `Link`, which
watches Next's `useLinkStatus`; forms hold a `FormWait`, which watches
`useFormStatus`; the search field on Search, which jumps to a result on Enter, wraps the
jump in a transition and shows the same `Wait` while it is pending.

The avatar is the player's active glyph : the profile's `ActiveAvatarImageType`, drawn with the glyph's art from `@wfcd/items` (`avatarOf()` in `domain/profile/avatar.ts`), as the chip's and Profile's squares. A profile that names no glyph, or one the catalog lacks, keeps the square the frame draws. The demos wear Cephalon Cy's glyph and Conquera Ordis's, set by the fixture source. A live response read on 2026-10-23 carries no glyph anywhere: its only image-like fields are `LoadOutPreset.PresetIcon`, empty, and `GuildEmblem`, a flag. A live player therefore wears the game's default glyph, Lotus Symbol (`AvatarImageDefault`, the one every account starts with), until the player can choose one; the square stays only if the catalog lacks it.

## The first tour

Built by T-45. The first time a player reaches a screen
with both the header's chip and the tab bar, four hotspots walk them through
the shell, one at a time, each drawn by its frame. Each says what the
section holds and what the player can do there, in one or two
short sentences:

| Step | Points at        | Frame                          | Words                                                                                           |
| ---- | ---------------- | ------------------------------ | ----------------------------------------------------------------------------------------------- |
| 1    | Star Chart's tab | `1426:401` Tour — 1 Star Chart | "What each place has to master or collect. The ring shows how much gear you've mastered there." |
| 2    | Catch up's tab   | `1426:485` Tour — 2 Catch up   | "Everything new from the update you pick on, and how to get it."                                |
| 3    | Search's tab     | `1426:569` Tour — 3 Search     | "Look up anything you want, or take a milestone. You get every step, in order."                 |
| 4    | The player chip  | `1426:653` Tour — 4 Profile    | "Your account and your settings. Tutorial, in Settings, plays this tour again."                 |

- A scrim covers the screen but the hotspot, lit at its exact size and corners,
  with no border (owner, 2026-12-19; a red ring until then). A pointer on the
  card, 24 by 12 px, reaches for its centre. The coach mark, on `--surface-raised`, says "{n} of 4" with
  **Skip** at its right, the step's name in Heading and its words, 12 px apart;
  16 px under them, **Back** (secondary) and **Next** share the row. The first
  step has no Back and keeps Next in its half; the last has no Skip, and
  **Done** in place of Next. It sits above a tab and below the chip, 12 px from it and 16 px from the
  window's edges.
- Next and Back slide the light, the card and its pointer to the other hotspot
  (BR-95). The focus stays on the button that moved it, or on Next where there
  is no Back.
- It is a modal dialog: the focus starts on Next, Escape skips. Skip, Done
  or Escape end the tour and keep `wf_tour` for a year, so it never shows
  again on this device. Disconnect leaves it: the tour belongs to the
  device, not the account. So do `wf_relief` and `wf_motion`.
- The server leaves the tour out of the page once `wf_tour` is set, so it
  never flashes in.

## After an update

Built by [BR-93](../business-rules.md#br-93--after-an-update-the-app-says-what-changed-once).
In the app alone, the first screen shown on a new version, whichever it is
(BR-100), opens a bottom sheet over it ([`1415:11040` Star Chart — Archive updated — Sheet](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1415-11040),
[`1358:7801` One note](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1358-7801)): the icon
`history-edu` in a gold ring, "Version {version}", "Archive updated", one to
three notes, each a title and a line, "And more…" when the version brings
others, then **Notes ↗** and **Got it**, each half of one row.

- The words are in `src/content/app-news.ts`, for one version: the one in
  `desktop/package.json`. A test fails when the two differ, so a version
  cannot ship without its notes. They travel inside the app and need no
  network.
- It is a bottom sheet (BR-94): the focus starts on Got it. Closing it, in any
  way, keeps the version in `wf_news`, and it does not show again. Notes
  opens the browser and leaves the sheet open.
- It shows when `wf_news` is not the running version. Connect writes the
  running version when the device has none, so a first install sees nothing.
  A player who comes from a version without this notice has an account and no
  `wf_news`, and sees it.
- A player who skips versions sees the notes of the one they now run.
- It waits for the first tour to end. Disconnect leaves `wf_news`, as it does
  `wf_tour`.
- On a window too short for it, it scrolls inside itself.

## What was unlocked

Built by [BR-96](../business-rules.md#br-96--what-a-new-reading-unlocked-is-told-once).
The first screen after a new reading, whichever it is, opens a bottom sheet
with what that reading unlocked.

| What         | What changed          | What comes next                                                    | Its button                        |
| ------------ | --------------------- | ------------------------------------------------------------------ | --------------------------------- |
| Mastery Rank | New rank              | The rank after it                                                  | See the way to it (`/goals/rank`) |
| Milestone    | Milestone reached     | What it gave or opens                                              | Go to the place, or to Search     |
| Planet       | New on the Star Chart | How many things are there to master                                | Go to the planet                  |
| Item         | Mastered              | How many of its category are left where it comes from, within rank | See them, or go to the place      |

- `src/app/unlocks.ts` compares the two readings and words each one;
  `src/domain/profile/unlocks.ts` decides what counts.
- Closing the sheet, in any way, or following its button forgets the older
  reading (spec 11), so the notice does not come back.
- The icon lights up once as the sheet comes up: it grows, its ring closes and
  its glow rises. The list of several has no lights.
- It waits for the first tour and for Archive updated.

## Data and sources

- Display name, Mastery Rank: the profile, through the screen context.
- Rank title: `SHELL.rankTitle`, the names on the wiki's Mastery Rank page.
- The way to the next rank: `rankProgress()` in
  `src/domain/profile/mastery-rank.ts`, over `XPInfo`, `Missions`,
  `PlayerSkills`, the catalog and the wiki's node mastery (BR-76).
- Last read and next read: the cache's stored time and `nextReadAt()`.
- Icons: the wiki, served from its host and never rehosted.

## Components

Each is one component with its Storybook stories: `Alert`, `AppUpdated`
(three notes and more, three notes, one note), `Toast`, `Header`, `PlayerChip`,
`RankOverview` (In progress, Many to rank, Nothing to rank, Test ready,
Highest rank), `ItemChip` (Default, Done, More, Hover, Focus), `EmptyState`,
`TopBar`, `TabBar` and `Tab` (active, inactive), `List` holding a
`ControlRow` per setting, `Segmented`, and `Button` in the red filled variant
Disconnect uses; Profile is a screen.

## Acceptance

1. At 390 px the header, the top bar, the tab bar and Profile match
   `662:5177`, `662:6188`, `662:6837` and `662:4642`.
2. The shell shows and hides as the table above says, on every route.
3. The active tab follows the table above, `/item` included.
4. At 360 and 600 nothing overlaps or is cut, and wider than 600 the page stays a centred 600 px column (BR-39).
5. Disconnect clears both cookies and lands on `/connect` with an empty field.
6. The read cycle shows the real last read and the next read in the player's
   own time; after a failed read, the band of BR-69 in its place.
7. A read that worked shows its toast once, never on the demo; a refresh or
   going back does not show it again.
8. A screen that takes longer than 400 ms shows the loading screen over the
   page; a quicker one shows nothing.
9. Every part has its stories, in every state the frames draw.
10. With Cy, Profile shows "Mastery Rank 27" and the square filled to the
    share of the way to Rank 28, as a link to the goal, with no chips
    (`request.test.ts`, `rank-view.test.ts`).
11. The notice after an update shows once per version, on any screen, never on a first
    install nor on the demo site (`request.test.ts`, `content.test.ts`).
12. `pnpm check` passes.

## Frame corrections

The frames linked above are the design as it stands.
