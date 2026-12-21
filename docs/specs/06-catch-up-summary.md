# 06 · Catch up: What's new

The answer to "what did I miss?": everything added to the arsenal and the
collection from the update the player picked on, that one included. What's new
is a menu of categories, each counting what is new; a category opens its own page, and
each thing on it opens its item page. In onboarding, Skip goes to the map.

## Frames

- [`662:4885` What's new](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=662-4885): the menu, from the Catch up tab.
- [`679:4789` What's new — From Where to start](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=679-4789): the onboarding entrance, with
  Skip and no tab bar (BR-41).
- [`675:5527` What's new — Nothing new](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=675-5527): the card, then the empty state
  and Onkko's line.
- [`662:6072` What's new>Updates](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=662-6072): the update list the chosen-update card
  opens.
- [`662:5040` What's new>Warframes](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=662-5040): a category's page.
- [`675:5570` What's new>Warframes — Beyond reach](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=675-5570): the page ends in the
  empty state of BR-61, under the list.
- [`1072:7822` What's new>Warframes — All beyond reach](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1072-7822): the page holds only that state.
- [`1072:7647` What's new>Warframes — To get](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1072-7647),
  [`1072:7703` — Mastered chosen](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1072-7703) and
  [`1072:7759` — Nothing to get](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1072-7759): the View of an Arsenal
  category (BR-15).
- [`1394:8437` What's new>Updates — No match](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1394-8437): a
  search no update answers, the `auto-stories` empty state.
- [`1178:8780` What's new>Warframes — Nothing mastered](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1178-8780): Mastered chosen
  when no new warframe is mastered yet, the `explore` empty state.

## Rules

- [BR-11](../business-rules.md#br-11--say-plainly-where-the-game-stands-now):
  what the card says it counts from.
- [BR-12](../business-rules.md#br-12--everything-new-that-the-sources-record):
  everything new a source dates, and nothing it does not.
- [BR-13](../business-rules.md#br-13--the-chosen-update-card-opens-the-update-list):
  the card opens the update list.
- [BR-15](../business-rules.md#br-15--no-mastered-or-rank-here-only-new):
  no Mastered or Rank marker, only NEW; an Arsenal category has a View.
- [BR-59](../business-rules.md#br-59--what-the-player-can-reach) and
  [BR-61](../business-rules.md#br-61--a-group-shows-what-is-in-reach-and-counts-the-rest):
  a category's page lists what the player can reach; the rest is counted.
- [BR-16](../business-rules.md#br-16--what-each-arsenal-group-holds):
  what each Arsenal group holds.
- [BR-35](../business-rules.md#br-35--catch-up-is-what-whats-new-draws):
  Arsenal and Collection, and nothing else.
- [BR-36](../business-rules.md#br-36--from-whats-new-an-item-or-skip-to-a-place):
  an item, or Skip to a place.
- [BR-39](../business-rules.md#br-39--wider-than-the-frames-the-layout-follows-width-classes),
  [BR-41](../business-rules.md#br-41--catch-up-has-two-entrances) (the tab
  bar follows the entrance),
  [BR-42](../business-rules.md#br-42--the-placeholder-circles-are-the-games-icons)
  (category icons), [BR-43](../business-rules.md#br-43--one-date-format-mar-2026)
  (the date).

## What the screen does

Route `/catch-up` with a month chosen (`wf_since`). From the top, as `662:4885`
draws it:

1. The header with the player chip; the tab bar only after the tab's entrance
   (BR-41).
2. Onkko's line, "We are prepared to provide.", once the player has reached
   Cetus and has not turned the phrases off (BR-64).
3. **What's new**, and the lead "What came out from your update on. Open a
   category to see how to get each one."
4. The **chosen-update card**: the update's art, "Counting from", its name and
   "Update {version} · {Mon} {year}", and a chevron.
5. The **Arsenal** divider and its categories: Warframes, Weapons, Companions,
   Vehicles (BR-16).
6. The **Collection** divider and its categories: Resources, Relics, Mods,
   Arcanes, Incarnons, Ephemera, Honoria.
7. From Where to start, **Skip**, a secondary button (BR-40). From the Catch up
   tab there is none.

### A category row

Each divider holds its categories as one grouped list (`List item`): the
category's game icon (BR-42), its name, "{n} New" in the accent colour and a
chevron. The row opens the category's page. "{n} New" counts what is in reach
and what is not.

A category with nothing new does not render, and a divider with no category
under it does not render either. The frames draw every category with sample
data; which appear is the data's (BR-12, BR-33). Today Resources, Incarnons,
Ephemera and Honoria have no dated source, so they never appear.

### A category's page

Route `/catch-up/{category}`, under the top bar titled with the category
(spec 04), as `662:5040` draws it: Onkko's line, the lead "What came out
from your update on. Pick one to see how to get it.", and what is new and in
the player's reach (BR-59), one `Summary row` each in a grouped list.

A row is the item's art, its name in the display face without the word its
category already says ("Hunhow" under Honoria, "Axi A21" under Relics), and
under it the first line of the item's own Overview (`briefOf()`, spec 09): the
reading in gold, "~{n} Runs · Rotation {x}" (BR-56), and the place under it
("Saya's Visions · Shrine Defense"). A line the data does not have is left out,
never filled with a placeholder. A first line with no reading reads its title
instead ("Complete The Teacher", "Find a Kuva Larvling"), so no row shows a bare
name (2026-10-23). The gold line is the line's phrases in words (a drop's runs,
a relic's rarity and chances, a vendor's price); the place is its `where`, or
the names the reading carries when it has none ("Zariman" for Cephalon Melica's
wares). A drop with no node names what its step plays, defeats or opens: "The
Descendia: Roathe" for Uriel, "Exploiter Orb" for Hildryn, "Zariman" for a
bounty; a relic's chances name the relic ("Axi P10 Relic" for Caliban Prime). So
no row shows odds without where they come from. No Mastered or Rank marker
(BR-15). The row opens the item's page, with the Catch up tab as its origin
(spec 04).

An Arsenal category whose state the profile can tell has **View**, To get and
Mastered, under the lead (BR-15). To get opens first, keeps what is left to
master and ends in the beyond-reach state; Mastered keeps what is mastered, in
reach or not, without it. A view with nothing in it shows the empty state. The
choice stays in the address (`?view=mastered`). "{n} New" still counts it all.

What is new and beyond reach is not drawn: the page ends in the empty state,
"{n} more out of reach", with what stands in the way (`675:5570`, BR-61). It
opens nothing. A category whose new things are all beyond reach shows only that
state, titled "{n} new {kind} out of reach".

### The chosen-update card

- The chevron opens **Updates** (`662:6072`), a page under the top bar, with
  the lead "Pick an update. What's new counts from there.", then
  Catch up's search field, which filters by name, number or date as BR-08 sets
  and shows Catch up's empty state when nothing matches : every update newest
  first as update cards (spec 05), the newest game update still carrying
  **Newest** and the one What's new counts from carrying **Selected** (BR-75,
  [`982:6725` What's new>Updates —
  Selected](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=982-6725)),
  five, then "Show more", five more each time, as on Catch up. Choosing one sets
  `wf_since` and returns to What's new from that month, keeping the entrance.
  Back returns without a change.
- The eyebrow reads "Counting from", in the accent colour, whatever the profile
  holds (BR-11).

### Skip

Opens the map on the frontier, or on the focus when there is no frontier
(BR-36). It shows only from Where to start, where it is the only way on besides
a category; the tab bar does that work from the tab.

## States

| State                      | Frame                                                                   |
| -------------------------- | ----------------------------------------------------------------------- |
| The menu                   | `662:4885`; from Where to start, `679:4789`                             |
| A category's page          | `662:5040`                                                              |
| Something new beyond reach | The page ends in the empty state (`675:5570`, BR-61)                    |
| An Arsenal category's View | `1072:7647`, `1072:7703`; nothing in it, `1072:7759`                    |
| Updates open               | `662:6072`                                                              |
| Nothing from the month on  | The card, the empty state and Onkko's line; no lead, no divider, no row |

Nothing from the month on happens when the catalog dates nothing from then on:
an update that added no item, or one so new that the catalog does not carry it
yet. The empty state reads "Nothing new since {Mon} {year}" and "The arsenal and
the collection have nothing from then on yet."

Skip follows the last list, or the empty state, as the frames draw it; it is
not held to the foot of the window.

## Data and sources

- What shipped: `releasesSince()` and `shelfOf()` in
  `src/domain/catalog/releases.ts`, from `releaseDate` and `introduced` in
  `@wfcd/items`, and Prime parts for relics (BR-12); a month counts what
  shipped in it and after it (BR-35).
  `whatsNew()` in `src/domain/catalog/whats-new.ts` splits
  each category into what is in reach and what is counted (BR-59, BR-61): an
  item's rank against `PlayerLevel`, and the place of its best route in the
  place index (`bestPlaces()`), or a collectible's best route, against the
  places reached.
- The row's lines: the item's plan through `briefOf()` in
  `src/domain/catalog/summary.ts`, the same answer as its page.
- The card: `updateStanding()` and `bannerUpdates()` in
  `src/domain/catalog/updates.ts`; art from the patch notes, else `data/vendor/update-art.json`.
- The frontier and the focus: as on Where to start (spec 03, spec 07).
- Category icons: `gameIcons()` in `src/infra/wiki/icons.ts`, the wiki's,
  never rehosted. Incarnons, Ephemera and Honoria have none, and render
  without one.
- A row opens `/item?name=&from=resume` (`itemRoute()`), the item page of spec 09.

## Components

`FeaturedCard`, `Divider`, `List` and `ListItem`
(with a badge), `SummaryRow`, `UpdateCard`, `TopBar`,
`EmptyState`, `OnkkoLine`, and `Button` (secondary for Skip,
text for "Show more"), each with its stories.

## Acceptance

1. At 390 px each state matches its frame in "App flows".
2. At 360 and 600 nothing overlaps or is cut, and wider than 600 the page stays a centred 600 px column (BR-39).
3. Only categories with something new render, and only the dividers above
   them.
4. A category opens its page; a row opens its item with the Catch up tab lit;
   from Where to start, Skip opens the map on the frontier or the focus, and from
   the tab there is no Skip.
5. Choosing an update in Updates re-measures from its month, that month
   included: the newest update shows what it brought.
6. No quests, no Nightwave, no suggested goal anywhere on the screen.
7. With the Ordis fixture (Mastery Rank 2), a category's page shows only what
   is in reach and ends in its beyond-reach state, and "{n} New" counts both. With no
   `PlayerLevel` and no `Missions[]`, nothing is counted away (BR-59,
   BR-61).
8. `pnpm check` passes, with tests for which categories render, for the
   row's lines and for what the beyond-reach state counts.

## Frame corrections

The frames linked above are the design as it stands.
