# Iconography

The interface speaks through a small set of icons. Each icon has one meaning,
and each meaning keeps its icon everywhere it shows. This page is the
dictionary. Figma draws the same dictionary in the frame
[`1448:218` Iconography](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe?node-id=1448-218)
on the Design System page, and the code holds it in `ICONS`
(`src/ui/Icon/language.ts`).

## The rules

1. **One icon, one meaning.** A meaning can show in many places; an icon never
   stands for two things.
2. **The same thing, the same icon.** The Necramech wears `smart-toy` on its
   category and on its milestone; a quest wears `auto-stories` on its card and
   in How to get; a Kuva Lich wears `target` on its card and in How to get.
3. **The game's own icons first.** A category, a resource or an item shows the
   game's icon or art ([BR-42](business-rules.md#br-42--the-placeholder-circles-are-the-games-icons)).
   The interface's own icons are Material Symbols Rounded, outlined, weight 400,
   on the 24 px grid.
4. **One place picks an icon.** In code, a screen or a component asks `ICONS`
   for a meaning (`ICONS.empty.noMatch`), never for an icon by its name.
5. **A new meaning gets a new icon.** It is drawn in the Iconography frame and
   the Icons row of the Design System page first, then added to `glyphs.ts`
   and `language.ts`. When no Material Symbol fits without repeating one
   already taken, the owner chooses.

`tests/icon-language.test.ts` holds the rules: it fails when two meanings share
an icon, when a glyph has no meaning or a meaning no glyph, and when a file
outside `language.ts` names an icon directly. `tests/mod-effects.test.ts` checks
that the mod families in `mod_stats.yaml` are the ones `ICONS.mod` draws.

## The dictionary

### Tabs: where you are

| Icon        | Meaning    | Where                                               |
| ----------- | ---------- | --------------------------------------------------- |
| `explore`   | Star Chart | The tab bar; an empty lens of a place or a category |
| `hourglass` | Catch up   | The tab bar; Where to start; an empty Catch up list |
| `search`    | Search     | The tab bar; Where to start                         |

### Controls: what a tap does

| Icon                      | Meaning                | Where                             |
| ------------------------- | ---------------------- | --------------------------------- |
| `chevron-backward`        | Back, and turned, Open | The top bar; every row that opens |
| `close`                   | Close                  | Sheets                            |
| `check-box-outline-blank` | Not checked            | Checkbox                          |

Checked is drawn by `Checkbox` itself, its tick animated; Figma's
`Icon/check-box` stands for it.

### Alerts: the app's own states

| Icon           | Meaning       | Where                           |
| -------------- | ------------- | ------------------------------- |
| `info`         | Information   | Alert Informative; a mod's note |
| `check-circle` | It worked     | Alert Success; the toasts       |
| `warning`      | Take care     | Alert Warning                   |
| `error`        | It went wrong | Alert Error                     |

### Empty states: why a list is empty

| Icon         | Meaning                 | Where                                         |
| ------------ | ----------------------- | --------------------------------------------- |
| `search-off` | Nothing matches         | A search or a filter with no result           |
| `lock`       | Beyond reach            | What the player's progress has not opened yet |
| `done-all`   | Nothing left to suggest | Search, once every card is done               |

An empty list that is simply empty, with nothing to search and nothing locked,
wears the icon of its tab: `explore` on the Star Chart, `hourglass` on Catch up.

### Progress, the app and the demo players

| Icon                | Meaning                  | Where                                |
| ------------------- | ------------------------ | ------------------------------------ |
| `workspace-premium` | Mastery Rank             | The rank's goal and its empty states |
| `stars`             | An item at its last rank | Unlocks, when its group has no icon  |
| `history-edu`       | The app's notes          | The notice after an update           |
| `support-agent`     | Ordis, a demo player     | Connect and Onboarding               |
| `radar`             | Cy, a demo player        | Connect and Onboarding               |

### Categories with no game icon

| Icon            | Meaning   |
| --------------- | --------- |
| `rocket-launch` | Archgun   |
| `swords`        | Archmelee |
| `smart-toy`     | Necramech |
| `cyclone`       | Incarnons |
| `flare`         | Ephemera  |
| `military-tech` | Honoria   |

### Milestones

Search's cards and Milestones reached ([BR-86](business-rules.md#br-86--search-suggests-the-progression-walls-one-step-at-a-time)).

| Icon           | Meaning                                    |
| -------------- | ------------------------------------------ |
| `flag`         | The next planet                            |
| `package-2`    | An item, on a card with no icon of its own |
| `auto-stories` | A quest                                    |
| `target`       | A Kuva Lich                                |
| `skull`        | The Steel Path, a game mode                |
| `biotech`      | The Helminth                               |
| `visibility`   | The New War                                |
| `dark-mode`    | Jade Shadows                               |
| `diamond`      | An Archon hunt                             |
| `auto-awesome` | Constellations                             |
| `orbit`        | Tau                                        |

Build a Necramech wears the Necramech's own `smart-toy`.

### Mod effects

One per family of `mod_stats.yaml` ([BR-87](business-rules.md#br-87--a-mod-says-what-it-does)).

| Icon             | Family          |
| ---------------- | --------------- |
| `crisis-alert`   | Critical        |
| `emergency-heat` | Status          |
| `science`        | Element         |
| `bolt`           | Ability         |
| `shield`         | Survival        |
| `speed`          | Speed           |
| `explosion`      | Damage          |
| `tune`           | Handling        |
| `extension`      | Everything else |

### How to get

One per kind of route, in the `Route line` of the item's Overview.

| Icon                      | Meaning                                       |
| ------------------------- | --------------------------------------------- |
| `public`                  | A mission: a node, or any mission on a planet |
| `all-inclusive`           | The Circuit, an endless mission               |
| `assignment`              | A bounty                                      |
| `hexagon`                 | A relic                                       |
| `sports-martial-arts`     | An enemy or a boss                            |
| `castle`                  | The clan's Dojo: its research and its rooms   |
| `storefront`              | A vendor                                      |
| `shopping-cart`           | The Market                                    |
| `precision-manufacturing` | The Foundry                                   |
| `luggage`                 | Baro Ki'Teer                                  |
| `tactic`                  | An invasion                                   |
| `event-busy`              | Vaulted, not to be had now                    |
| `pets`                    | A companion it comes with                     |
| `handshake`               | A syndicate                                   |
| `swap-horiz`              | A trade with another player                   |
| `podcasts`                | Nightwave                                     |
| `signpost`                | A way the wiki tells, of any other kind       |

A quest's route wears `auto-stories`, and a Lich's or a Sister's `target`, as
on their milestones.

## What changed on 2026-12-21

The audit found icons with two meanings. Each kept the meaning it had first,
and the other took a new icon:

| Icon                      | Kept            | Moved                                                                                   |
| ------------------------- | --------------- | --------------------------------------------------------------------------------------- |
| `rocket-launch`           | Archgun         | Ordis to `support-agent`; Tau to `orbit`                                                |
| `military-tech`           | Honoria         | Cy to `radar`; Mastery Rank to `workspace-premium`; an item at its last rank to `stars` |
| `swords`                  | Archmelee       | The New War to `visibility`; a mod's damage to `explosion`                              |
| `flare`                   | Ephemera        | A mod's status to `emergency-heat`                                                      |
| `precision-manufacturing` | The Foundry     | Build a Necramech to the Necramech's `smart-toy`                                        |
| `biotech`                 | The Helminth    | An item card to `package-2`                                                             |
| `auto-stories`            | A quest         | No match to `search-off`; beyond reach to `lock`                                        |
| `flag`                    | The next planet | Nothing left to suggest to `done-all`                                                   |
| `explore`                 | Star Chart      | A place search with no match to `search-off`; Catch up's empty lists to `hourglass`     |

Released apps still read `icon` in `mod_stats.yaml`; from 2.6.0 the app takes
a family's icon from `ICONS.mod` and ignores that field.
