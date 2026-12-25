# 10 · Step by step

The full route to one item or quest for this player: what they need first, in
what order, and where to go for each part, best odds first. It is the long
version of the short answer on the item's page, and it is built exactly as the frames draw it.

## Frames

- [`677:7827` Item>Step by step — Every part from one place](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=677-7827):
  the page at its plainest; the scenarios below are the rest.

Row states:

- [`479:3620` Step row](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=479-3620):
  a collapsed row; State=Done (`1220:7391`) is a met prerequisite, closed, its
  title in `ink/dim`.
- [`465:477` Component row](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=465-477):
  a component, Open, Collapsed or Locked, with no checkbox.

The scenarios. Each is a case the grammar must place, and each is an
acceptance test:

| Frame       | Item             | What it proves                                                                                                                                  |
| ----------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `677:7827`  | Dante            | Every part from one place: How to get once, a flat Blueprints list                                                                              |
| `677:8763`  | Ash              | Every part from a different place: one section per part, ordered by odds                                                                        |
| `677:8135`  | Ember            | Parts share a place, the main blueprint is bought: "Buy … Blueprint" closes Prerequisites                                                       |
| `677:8443`  | Gyre             | One hub, different bounty tiers: one section per part, each its tier                                                                            |
| `677:9075`  | Nezha            | No drop table: researched in the dojo, "Join or create a clan"                                                                                  |
| `677:10331` | Kuva Sobek       | A Kuva Lich: steps, then an alternative ("Or trade…"), prerequisites to the root                                                                |
| `677:12268` | Tenet Tetra      | A Sister of Parvos: the same system as Kuva                                                                                                     |
| `677:12568` | Prisma Gorgon    | Baro Ki'Teer: a rotating vendor, paid in Ducats and Credits                                                                                     |
| `677:9379`  | Gyre Prime       | A Prime in rotation: relics per part                                                                                                            |
| `677:9695`  | Ember Prime      | A vaulted Prime: the Prime Vaulted status row, vaulted relics. Ember Prime itself came back for good with Update 45; Saryn Prime reads so today |
| `677:10011` | Ivara Prime      | A vaulted Prime in Resurgence: Acquire Aya, Visit Varzia, then relics                                                                           |
| `677:11052` | Chesa Kubrow     | Bred: gear, optional steps, the Incubator                                                                                                       |
| `677:11660` | Adarza Kavat     | Bred from genetic codes                                                                                                                         |
| `677:10748` | Bhaira Hound     | Two systems composed: the Sister plan plus "Assemble the Hound"                                                                                 |
| `677:11964` | Vizier Predasite | Revived by Son: a procedure of steps                                                                                                            |
| `677:11356` | Vasca Kavat      | A special companion: infection, no Mastery row                                                                                                  |
| `979:7226`  | Bronco           | A Circuit reward: "Play the Circuit", the tier in the detail (BR-74)                                                                            |
| `979:6517`  | Ferrite          | A resource any mission drops: "Play any mission on {planet}", then its best drop (BR-72)                                                        |
| `979:6676`  | Fieldron         | A built resource: its drop, where its blueprint comes from, the foundry, Components                                                             |
| `979:6915`  | Axi A21 Relic    | A relic: one node a row, rotations joined, "Or" for the rest. Axi A21 itself stopped dropping by Update 45                                      |
| `979:7074`  | Axi A2 Relic     | A vaulted relic: "Trade for it with another player", then Baro Ki'Teer                                                                          |

The data decides every title, reading and passage (BR-33); the frames' layout,
row types, states and order are the design. They will drift as the game data
changes; the layout is what each frame fixes.

- [`677:12872` Item>Step by step — Quest](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=677-12872): a quest placed in the grammar: "Quest" as kicker and no state; Prerequisites with the quests and junctions before it and what it needs owned; How to get with where it starts and the wiki's passage.
- [`1218:7495` Item>Step by step — Prerequisites met](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1218-7495): the Archon Hunt once The New War and Veilbreaker are done: "Complete 2 quests" met (`Step row` State=Done, a round `fill/dim` marker, no line), then "Have a Warframe at rank 30" left.
- [`1218:7661` Item>Step by step — Game mode](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1218-7661): The Steel Path: "Game mode" as kicker, "Milestones" in the top bar, and "Clear every node of the Star Chart" among its Prerequisites.
- [`677:13172` Item>Step by step — Locked](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=677-13172): Kuva Sobek for a player below its Mastery Rank: the rank row at full contrast with its gap, everything after it locked.

## Rules

- The grammar: [`scenario-guidelines.md`](../scenario-guidelines.md), and
  [`step-by-step.md`](../step-by-step.md).
- Row states: [BR-20](../business-rules.md#br-20--a-collapsed-row),
  [BR-21](../business-rules.md#br-21--a-component-is-read-never-ticked),
  [BR-63](../business-rules.md#br-63--a-plan-dims-what-waits-on-an-unmet-prerequisite)
  (locked).
- By scenario: [BR-22](../business-rules.md#br-22--mastery-rank-0-is-not-shown)
  to [BR-32](../business-rules.md#br-32--components-gather-everything-the-plan-names).
- Settled for this spec: [BR-48](../business-rules.md#br-48--the-wikis-prose-runs-as-the-frames-draw-it-in-paragraphs)
  (prose in paragraphs), [BR-49](../business-rules.md#br-49--relic-rows-open-the-best-or-the-rest)
  (relic rows), [BR-50](../business-rules.md#br-50--highest-chance-carries-no-number)
  ("(Highest chance)").
- [BR-37](../business-rules.md#br-37--a-goal-opens-the-steps-of-what-it-names):
  a quest's Step by step.
- [BR-72](../business-rules.md#br-72--collection-reads-like-an-item) (a
  collection item's steps), [BR-73](../business-rules.md#br-73--every-wiki-link-opens-a-page-the-wiki-has)
  (every link opens a page) and [BR-74](../business-rules.md#br-74--a-drop-tables-label-is-never-a-place-to-go)
  (no table label as a place).
- [BR-39](../business-rules.md#br-39--wider-than-the-frames-the-layout-follows-width-classes).

## The page

The same page as spec 09, with **Step by step** chosen: the top bar, Onkko's
line, You're on, the hero and View stay; the sections below replace the
Overview's.

## The sections

In this order; a section with nothing in it does not render.

1. **Prerequisites**: facts to read, never to tick. Mastery Rank (never 0,
   BR-22), the slot (BR-23), quests root first (BR-28) and Junctions, each
   kind in one row when there is more than one (BR-66), hub unlocks, reaching
   a place, gear owned, standing, clan, a status row ("Prime Vaulted"), and
   last, "Buy … Blueprint" when the main blueprint is bought. Every row says
   how it is met : a standing row, "Earn standing with
   Red Veil until you reach Esteemed."; a place beyond a Junction, "Clear
   the Venus Junction on Earth."; a place off the star chart, the quest
   `grafo.yaml` names, "Complete Angels of the Zariman to open it.", or the
   place it follows, "It opens once you reach Phobos."; Earth, "Every Tenno
   starts here, once Vor's Prize is done."
2. **How to get**, when the parts share a source, or the system's steps
   (Lich, Sister, Baro, Varzia, breeding, Son), under the same title.
3. **Blueprints**, one flat list when every part shares a source; otherwise
   **one card per part** under the same divider, each opening with its
   header, "{Part} Blueprint" with the part's art as its icon, ordered by
   best odds (BR-25).
4. **Components**: what the player collects, in groups split by a plain
   line inside the card, as the frames draw it: first what only that place gives,
   then the rest. What a gear's recipe asks for is added in: a resource the plan
   already needs is summed into its row, and credits into the one credits row.
   What only an optional step's gear asks for is summed the same way into one last
   group, each row ending "(Optional)", so no resource appears twice (the Chesa
   Kubrow had shown its credits and Argon Crystal three times). No group carries a
   title. Each group ordered by rarity, credits last (BR-24), including every
   recipe the plan names (BR-32).

Each section is a card under a divider that names it. A part's card opens with
its header: the part's art and its title in the display face. Only Blueprints
and Components carry art; every other row is words alone (BR-85).

A quest or a game mode has two sections: Prerequisites and How to get, the
row that starts it, with the exact place or message that does. A thing it
needs owned reads "Have a Railjack", says where the player gets one and links
to its page. The Steel Path's Prerequisites add "Clear every node of the Star
Chart", whose detail names the planet with nodes left; the Archon Hunt's add
"Have a Warframe at rank 30"; a quest that starts in a Relay adds "Reach a Tenno
Relay", the row Baro's items use. Stages, rewards and schedules are left out: the
game shows them (BR-37). Awakening, the game's first mission, has no Prerequisites: nothing
stands before it. A prerequisite the profile proves met stays, read as met
(BR-88).

## The rows

### Prerequisites, How to get and part sections

A vertical line in `fill-strong` runs down the section.
Each row:

- **A diamond** on the line, for a step: 8 px, in `fill-strong`, 12 px
  (`space-5`) from the row's text; on the best route it is gold, like its
  title. On a locked step the diamond and its line fade
  with the row. An alternative ("Or …") has no
  diamond; it continues the row above (Kuva's "Or trade for a converted Kuva
  Lich", Ivara Prime's "Or Lith Q3 Relic").
- **The title**, bold: a verb and the thing. "(Optional)" ends an
  optional step. "(Highest chance)" marks the best route in a part section, and
  the title turns gold (BR-26, BR-50). A route is named by its node (BR-27).
  A drop listed as "{enemy} ({mode})" names the enemy,
  and one listed as "{planet} ({mode})" reads "Play {planet}", with the mode
  under it. Only an enemy is defeated: a mission, an event or a reward table
  reads "Play {it}" ("Play Nokko: Critter Liberation", "Play Family
  Reunion"), a container or a cache "Open {it}", a relic "Open {relic}", and
  a vendor's rank ("Conclave, Typhoon") "Buy it from {vendor}". A Conclave
  drop comes after every other route, since few players play Conclave
  (Balla's blueprint opens with Hok), as
  [`928:5860` Item>Step by step — Enemy drop](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=928-5860)
  draws it.
- **A chevron**, up while open. Every row starts open, as drawn, until the player folds it (BR-101).
- **The detail**, one line of data when there is one: "It drops at rotation C,
  7.5% a run, so about 1 in 13 runs." "Uncommon. 11% intact and
  20% radiant."
- **The prose**, the wiki's passage in its paragraphs, three sentences at
  most (BR-48).
- **Wiki ↗**, in the link colour, closing the passage. For a thing
  the app answers on its own page it reads "Archive →" and opens that page
  (BR-30). A page the wiki doesn't have is never linked: the row opens the
  page of what it is for instead (BR-73).

When a vendor whose place is known sells the thing and other ways fill the
four, the vendor takes the last one: Catulast sells the arcanes Perita's
missions drop. An enemy that only appears on the Steel Path says so, and when
every way is one of them, Prerequisites adds "Unlock The Steel Path".

When missions fill a collection item's four ways, the fourth is the best enemy
at 0.5% a kill or more, per kill
([BR-83](../business-rules.md#br-83--a-drop-from-an-enemy-is-never-left-out-by-missions),
[`1066:7245` Item>Step by step — Enemy drop after missions](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1066-7245)).

Relic rows follow BR-49: "Open {relic} Relic (Highest chance)" with the
diamond, then "Or {relic} Relic" for the others, "(Vaulted)" on a vaulted one.

### Components

No line and no diamond. Each row: a checkbox, the thing's art with no ground
behind it, "{name} ×{n}" in bold, a chevron, and under them,
starting where the art starts so nothing sits under the checkbox, the description with **Wiki ↗**
closing its line. A resource's description is where it comes from; one that
comes from nowhere but the foundry, a cut gem or an alloy, says what it is made
from ("Made in your foundry from 10 Azurite and 1,000 Credits."), and the
credits say where credits come from. The row opens the
thing's own page (BR-67). A component has no checkbox (BR-21).

### A collapsed row (`479:3620`)

Only the title and a chevron pointing down. The chevron opens it. A fold is
kept for that item ([BR-101](../business-rules.md#br-101--an-item-is-found-as-the-player-left-it)).

### Locked rows (BR-63)

When Prerequisites holds a step the profile proves unmet, a Mastery Rank above
the player's or a junction whose tag `Missions[]` lacks, that row keeps full
contrast with the gap as its detail ("Needs Mastery Rank 8. You are Mastery
Rank 5."), and every row after it, in
every section, is drawn Locked: `Step row` Locked (`526:96`, `1087:7336` with art) and
`Component row` Locked (`526:102`), at half opacity, open and readable, never hidden. A quest with no evidence, or anything
else the profile cannot read, locks nothing.

## A collection item's Step by step (BR-72)

A mod, an arcane, a relic, a resource or anything else in Collection takes
the item's grammar with no Blueprints section: Prerequisites from its first
way, How to get with up to four ways (a resource's planets first, "Play any
mission on {planet}", then its drops by odds), then the blueprint's source
and "Build it in your foundry" when it is built, and Components from its
recipe. A vaulted relic has no way left but trading and Baro Ki'Teer. A relic
is vaulted when DE's drop tables give it nowhere: `@wfcd/items`' own flag had
Update 45's new relics as vaulted and 17 gone ones as not.

## A quest's Step by step (BR-37)

A quest has no frame of its own and is placed in the grammar: the page's hero
shows the quest's art and "Quest" as kicker, with no state; **Prerequisites**
holds the quests and junctions before it (BR-28) and its Mastery Rank; **How to
get** names where it starts, with the wiki's passage. It has no Blueprints and
no Components unless the quest asks for an item to be built.

## The Mastery Rank goal (BR-76)

Frames [`1001:7231` Goal>Step by step — Mastery Rank](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1001-7231),
[`1009:7703` — Many to rank](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-7703), [`1495:9955` — All shown](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1495-9955),
[`1009:7862` — Nothing to rank](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-7862),
[`1009:8025` — Test ready](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1009-8025) and
[`1480:347` — Gilded note](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1480-347). The page sits under Search's tab at
`/goals/rank`, with Search's top bar and Back to Search. It is built in the same
grammar as an item's Step by step:

1. Onkko's line, then "Mastery Rank" as kicker and the next rank as the name
   ("Rank 9", "Legendary 1").
2. The `Rank overview` (BR-77) with the wiki's icon of that rank in the
   square. Each item chip opens the item's page, with Search as its origin.
   Past three items, the More chip ("+4") adds the rest to the row (BR-77).
   Under it, when the player ranked an item that has to be gilded, an `Alert`,
   Informative: "Items you haven't gilded may be counted, so you may need a bit
   more than shown." (BR-76).
3. **The shortest way**: every way to close the gap, the most mastery a
   piece first. That row is the best, in the accent, with
   "(Most mastery)"; each one after it is an alternative, "Or …", with no
   diamond. Each says how many it takes and whether that covers what is left.

- "Rank a new Necramech": 8,000 each at rank 40, counting only the
  Necramechs the player never ranked.
- "Rank a new Warframe, companion or Archwing": 6,000 each at rank 30.
- "Rank a new weapon that goes to rank 40": Kuva, Tenet, Coda and a few
  others, 4,000 each.
- "Rank a new weapon": 3,000 each at rank 30.
- "Rank {items} to {max}", the items the overview names, with "You took
  them to ranks 12 and 18. That is enough for Rank 9." When they are not
  enough: "That takes you part of the way. New items do the rest." Its
  place is the mastery they have left, shared among them.
- "Raise your Intrinsics {n} ranks": 1,500 a rank of a Railjack or Drifter
  tree, while the nine trees have ranks left.
- "Complete {n} Star Chart nodes": the nodes, and their Steel Path, not yet
  completed, the ones worth the most first.
- With nothing left to rank, the items row is gone; with the bar full the
  section is gone.

4. **The test**: "Take the Rank {n} test", "Take it in the game once your bar
   is full. If you fail, you can try again right away.", then "What Rank
   {n} unlocks" when the catalog has items that need exactly that rank and
   the player never ranked ("14 weapons and 2 companions you cannot build
   yet.").

Rows are read, never ticked. A profile with no `XPInfo`, or at the highest
rank, has no goal, and the route returns to Search.

## Data and sources

- The Mastery Rank goal: `rankProgress()` in `src/domain/profile/mastery-rank.ts`,
  over `XPInfo`, `Missions` (with `Tier` for the Steel Path), `PlayerSkills`,
  every item that gives mastery (`masteryWeights()`, which corrects what
  `@wfcd/items` gets wrong, BR-76) and the node mastery the wiki keeps
  (`tag` and `mastery` in `wiki-nodes.json`, from `MasteryExp` in
  `Module:Missions/data`). What each kind of gear and an Intrinsic rank give is
  in `wiki-rules.json`. Its words are in `src/content/rank.ts`, which prints
  those figures and has none of its own.
- The plan: `stepPlan()` and `collectibleStepPlan()` in `src/domain/catalog/`,
  over the vendored wiki modules, DE's drop tables and the curated files. A
  collection item's ways come from `collectibleRoutes()` in `scenario.ts`, the
  same routes an item's parts use.
- Links: `wiki-pages.json`, from `pnpm data:wiki-pages` (BR-73).
- Prose: for a mission its type's Mechanics section, or its lead when it has
  none ; for a prose-only route the item's Acquisition
  section; otherwise the page's lead, or its Acquisition section when the lead
  only names the place (BR-48). Cached a day, its paragraphs
  kept (BR-48).
- Varzia's stock, live and cached ten minutes, only for a vaulted Prime on
  screen (BR-29).

## Components

`Divider` (sections and component groups), `SectionHeader` (part art),
`Timeline`, `StepRow` (step, optional, alternative, best; open, collapsed,
locked), `RowDetail`, `RowProse`, `WikiLink` (wiki, our page), `ComponentRow`
(open, collapsed, locked), each with its stories. Each
scenario frame above is a test of the view built from the catalogue's own
plan (`tests/steps.test.ts`), not a story: the plan is built on the server
from data Storybook does not load (2026-10-19).

## Acceptance

1. At 390 px every scenario above matches its frame in layout, row types,
   states and order, with the data's own texts.
2. A collapsed row matches `479:3620`; a component matches `465:477`, with no
   checkbox, and its description starts where its name does.
3. Prose shows the source's paragraphs, from the source BR-48 names for the
   row's kind: Mechanics for a mission, Acquisition for a prose-only route,
   the lead otherwise.
4. Relic rows read Open and Or; the best route reads "(Highest chance)" in
   gold.
5. A quest opened from Search renders in the grammar above.
6. With the Ordis fixture, Kuva Sobek's Mastery Rank row reads its gap at full
   contrast and every row after it is locked; with no `PlayerLevel` nothing is
   locked; a prerequisite quest with no evidence locks nothing (BR-63).
7. At 360 and 600 nothing overlaps or is cut, and wider than 600 the page stays a centred 600 px column (BR-39).
8. `pnpm check` passes, with a test per scenario that the plan has the sections
   and row types its frame draws.
9. Every link a step opens is a page the wiki has, and it helps with what the
   step asks without repeating the hero's link (BR-98, `wiki-links.test.ts`), and
   no title shows a drop table's label, two nodes joined, the bare name of
   the thing, or "100% a run" (`step-words.test.ts`).
10. With Cy, the Mastery Rank goal shows Rank 28, the shortest way and the
    test; a full bar leaves only the test (`rank-view.test.ts`,
    `request.test.ts`).

## Frame corrections

The frames linked above are the design as it stands.

- The View control (Overview, Step by step) is hidden: the goal has one view.
- "Both are in your arsenal, at ranks 12 and 18" reads "You took them to ranks
  12 and 18", since `XPInfo` keeps sold items too (BR-76). The Search card's
  "Two weapons in your arsenal take you there." reads "Ranking Lex and Boltor
  takes you there."
- The highest rank's header reads "Legendary 6", the highest the wiki lists.
