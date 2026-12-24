# 09 · The item: hero and Overview

Every item in the app opens this page, wherever the player found it. It shows
what the item is, whether the player has it, is still ranking it or has
mastered it, and the short answer to where it comes from: its blueprints and
the materials they call for.

## Frames

- [`662:5503` Item>Overview](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=662-5503):
  the page in its Overview view, the hero in the Rank state.
- [`677:6582` Item>Overview — Mastered](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=677-6582),
  [`677:6640` Item>Overview — Not obtained](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=677-6640),
  [`677:6694` Item>Overview — Not obtained Prime](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=677-6694):
  the hero Mastered, Not obtained, and Not obtained Prime.
- [`677:6750` Item>Overview — Collectible](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=677-6750):
  a resource's page. The hero is kicker, name, art with no state and its
  description, and the Overview is How to get in `Route line`s (BR-90).
- [`1441:9447` Item>Overview — No category](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1441-9447):
  Adlet Core, an item with no group of the map's: its kicker is its own type,
  its description the wiki's opening line.
- [`1445:9095` Item>Overview — How to get, every kind of route](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1445-9095):
  one `Route line` per kind of route, with its icon.
- [`1492:9476` Item>Overview — Bounties name their hub](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1492-9476):
  a bounty at each hub, and how Components and Step by step name it (BR-90).
- [`1394:8466` Item>Overview — Quest](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1394-8466) and
  [`1394:8533` Item>Overview — Game mode](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1394-8533):
  no state on the hero, and How to get with one row, where it starts.
- [`1004:7902` Item>Overview — Keep it](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1004-7902),
  [`1009:7045` — One recipe mastered](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-7045) and [`1009:7167` — Three recipes](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-7167):
  Keep it under the hero (BR-79).
- [`479:3589` Summary row](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=479-3589):
  a part's art over the blueprint. Every Summary row is a Material
  three-line list item : at least 88 px tall, its art an
  88 px square at the leading edge, the text padded `space-5` above and below
  and `space-6` at the sides, the name, then the reading in `Reading/Default`
  (Inter Semi Bold 14, gold) and the place in `Body/Default` (Inter Regular
  14, `ink-muted`). It has two kinds, Blueprint (the part over the blueprint)
  and Component (the thing's own art); a row whose thing has no art keeps the
  sunken ground of its 88 px square. How to get draws `Route line`, never a
  Summary row (BR-90).

- [`1156:9487` Item>Overview — Mod — Point Strike](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1156-9487) and its four
  siblings (Serration, Intensify, Infected Clip, Berserker Fury): a mod's card
  and what each stat does (BR-87). Point Strike is the reference: its art
  framed in its rarity's colour (Common here; Uncommon on Serration and
  Infected Clip, Rare on Intensify and Berserker Fury), and nothing on it or
  under it.
- Hunter Adrenaline (`1239:7362`), Acid Shells (`1239:7457`) and Aerial Ace
  (`1239:7552`): a line the game writes in prose, filled from the mod's own
  entry. Their How to get is hidden in the frame; it draws as on any mod.
- Aura — Growing Power (`1242:7907`): an aura's corner reads "+7".
- Lua challenge — Cunning Drift (`1242:8001`): How to get with one row,
  "Pass the Cunning Test", Lua.
- No number — Truth's Flame (`1246:7441`): a line with no number shows what
  it does and its note, next to a full effect.

## Rules

- [BR-17](../business-rules.md#br-17--the-hero-card-shows-the-items-state-for-this-player)
  and [BR-52](../business-rules.md#br-52--the-heros-state-lives-on-its-image):
  the hero's four states, on the image.
- [BR-18](../business-rules.md#br-18--every-image-sits-on-the-drawn-ground)
  and [BR-19](../business-rules.md#br-19--a-blueprints-art-carries-the-blueprint-behind-it):
  image grounds and blueprint art.
- [BR-97](../business-rules.md#br-97--the-hero-says-what-the-item-is):
  the kicker and the description.
- [BR-90](../business-rules.md#br-90--a-how-to-get-row-wears-the-icon-of-its-kind-of-route):
  How to get's rows, and [`iconography.md`](../iconography.md) for their icons.
- [BR-30](../business-rules.md#br-30--a-thing-we-curate-links-to-our-page-not-the-wiki):
  our page before the wiki.
- [BR-51](../business-rules.md#br-51--youre-on-names-the-items-place):
  "You're on".
- [BR-55](../business-rules.md#br-55--the-items-overview-is-blueprints-and-components):
  what the Overview holds.
- [BR-62](../business-rules.md#br-62--a-search-shows-everything-and-says-the-gap):
  an item beyond the player's reach opens on Step by step.
- [BR-39](../business-rules.md#br-39--wider-than-the-frames-the-layout-follows-width-classes),
  [BR-42](../business-rules.md#br-42--the-placeholder-circles-are-the-games-icons).

## What the page does

Route `/item?name=&from=&view=`, inside the shell, under the top bar titled
with the item's catalogue (spec 04), with the tab of the screen it was opened
from lit (`from`, spec 04). Back returns to the screen the player came from,
where they were on it; an item opened directly, with nothing before it in the
app, returns to the root of its tab. From the top:

1. Onkko's line, chosen by the item's state: "Well chosen." for an item the
   player has, ranked or mastered, and "These will assist." for any other, his
   line for browsing his wares on the wiki.
2. **You're on** (BR-51): "You're on {system} > {place}" with the place's art,
   when the item comes from a place, the Dojo included for anything
   researched (BR-57). An item from relics or from a game system has none. It
   opens the map on that place.
3. **The hero**, on the page and not on a card : the
   kicker, the name in the display face, the square image carrying the state
   and what the item is, on the Overview and on Step by step alike. The kicker is the catalogue
   ("Warframe", "Primary"…), or the item's own type where that says more
   ("Companion weapon" on Akaten, "Companion part" on Adlet Core, "Tektolyst
   Artifact"; `ITEM.types`), or its type alone when the map gives it no group
   ("Focus Lens", "Ship Segment"). The description is DE's
   (`@wfcd/items`, its "Location:" paragraph left out, since How to get says
   it), or the wiki's opening line when DE has none (`wiki-intros.json`),
   centred under the image in `Body/Default`, `ink-muted`, closed by
   **Wiki ↗** to the item's wiki page (the page `wiki-pages.json` checked,
   its section kept), in the link colour, as Step by step closes a passage.
   No description, no link:

| State               | Border and badge                    | Frame      |
| ------------------- | ----------------------------------- | ---------- |
| Rank                | Blue border, "Rank {n}/{max}" badge | `662:5503` |
| Mastered            | Green ground and border, "Mastered" | `677:6582` |
| Not obtained        | Grey border, no badge               | `677:6640` |
| Not obtained, Prime | Gold border, no badge               | `677:6694` |
| Cannot be read      | Grey border, no badge, no state     | —          |

A collectible (a mod, a resource, a relic…) has no rank and no state; its
hero is kicker, name and art, as `677:6750` draws a resource.

4. **Keep it** (BR-79), under the hero when other recipes take the item:
   "Keep it to build", then a `Built into` row of `Item chip`s, one per
   recipe, "{recipe} ×{count}" with the recipe's category icon. A recipe the
   player has mastered is dimmed (Done); with every recipe mastered, or none,
   there is no block. Each chip opens that recipe's page, with the same
   origin as the page it sits on.
5. **View**, a row holding a segmented control, **Overview** and **Step by
   step**. Overview is the default, then the view last chosen for that
   item (BR-101); the choice is also in `?view=steps` so a link can open
   either. Step by step is spec 10. An item beyond the player's
   reach (BR-59) opens with Step by step chosen, where the prerequisite in the
   way leads (BR-62); Overview is one tap away and shows as it always does.
6. The Overview view (BR-55), each section a divider naming it over its rows:

- **How to get** (BR-55): one `Route line` per source of the blueprints, in
  the order Step by step gives the parts. With several sources the second line
  names the parts each gives, then what to do there: "Barrel · Void Cascade".
  Without Blueprints, these are the plan's own How to get rows.
- A line names a mission node as the wiki and the players write it, "{Node}
  ({Planet})" over "{Mission}": "Armatus (Deimos)" over "Disruption", so it is
  found at once on the star chart. A Prime part names its relic ("Axi P10
  Relic"). The Overview alone tells the player where to go.
- **Blueprints**: one row per blueprint, the main Blueprint first, then the
  parts in the order Step by step gives them. Each row is the part's art
  over the blueprint (BR-19), its name, and its best route's reading in gold,
  "~{n} Runs · Rotation {x}" (BR-56) or its price. The place is in How to get.
- **Components**: one row per ingredient, "{name} ×{n}", with its art, its
  reading and its place when it has a known drop, and "{n} Credits" last. A row
  with no reading and no place shows its description from Step by step instead,
  so no row is a bare name; a thing bought from a vendor names the vendor; what
  only an optional step asks for ends "(Optional)".
- Without Blueprints, How to get holds the item's How to get or
  Acquisition rows, then Components. A quest's reward or a
  bought blueprint is how the item is had, so it leads, never its first
  ingredient (on Thornbak and Thalys). A quest's own page leads with the row that
  starts it.
- A How to get row is a `Route line` (BR-90): the icon of its kind of route
  on a gold tile, where first and what to do there under it ("Deimos" over
  "Any mission"), the odds at the trailing edge, the runs in gold over the
  rotation. No row in How to get shows art.
- Drawn in [`677:6750` Item>Overview — Collectible](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=677-6750),
  [`928:5859` Item>Overview — How to get row, Dojo research](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=928-5859)
  and [`1263:7250` Item>Overview — How to get row that names a vendor](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1263-7250).

### What a row does

- A blueprint row opens Step by step at that part's section.
- A component row opens that thing's own page when the app has one, and
  nothing otherwise (BR-30). Credits open nothing.
- A section's divider only names it; sections do not fold, since the
  frames draw no fold from T-27b on.

## Data and sources

- The plan: `stepPlan()` / `collectibleStepPlan()`, and the Overview through
  `overviewOf()` in `src/domain/catalog/summary.ts`, never a second engine.
- State: `XPInfo` through `src/domain/place/state.ts`.
- Keep it: the recipes that take the item, `usedIn` in
  `src/domain/catalog/dossier.ts`, each one's state from `XPInfo`.
- Art: `@wfcd/items` on `cdn.warframestat.us`, the blueprint ground from the
  catalog's `blueprint.png`; place art from the wiki.
- The catalogue kicker: the catalog's category, named as the map names its
  groups (spec 07), or the item's type (`@wfcd/items`).
- What the item is: `itemNote()` in `src/infra/catalog/notes.ts`, DE's
  `description` from `items.json`, then `wiki-intros.json`
  (`pnpm data:wiki-intros`).
- How to get's icons and words: `src/screens/item/routes.ts`, the icon of each
  route phrase from `ICONS.route` (`src/ui/Icon/language.ts`).
- A mod: its rarity, its type and its max-rank stats from `@wfcd/items`
  (vendored by `pnpm data:items`, the entry without `Beginner`,
  `Intermediate` or `Expert` in its path); what each stat does from
  `data/mod_stats.yaml` through `effectOf()` in
  `src/domain/catalog/mod-effects.ts`.

## Components

`TopBar`, `PlaceCrumb` (You're on), `ItemHero` (Rank, Mastered, Not obtained,
Not obtained Prime, no state, collectible), `Badge`, `Segmented`, `Divider`,
`SummaryRow` (blueprint, component), `RouteLine` and `RouteList` (How to get),
`BlueprintArt`, `BuiltInto` and
`ItemChip` (Default, Done, Hover, Focus), `ModOverview`, `ModEffect` (stat,
trigger, element, game words), `CompareBars`, `ElementCombo`,
`OnkkoLine`, each with its stories.

## Acceptance

1. At 390 px the page matches `662:5503`, and each state its frame in "App
   flows".
2. At 360 and 600 nothing overlaps or is cut, and wider than 600 the page stays a centred 600 px column (BR-39).
3. The hero shows the player's state from `XPInfo`, and no state without it.
4. You're on shows only for an item with a place, and opens the map there.
5. Overview opens with How to get on every item, then Blueprints and Components;
   its facts never contradict Step by step.
6. Every part's art sits on the blueprint ground.
7. An item beyond reach opens on Step by step unless `?view=` says otherwise.
8. Bolto shows "Keep it to build" with "Akbolto ×2" and "Hystrix ×1"; Dante,
   which no recipe takes, shows nothing (`request.test.ts`).
9. `pnpm check` passes.
