# Figma map

Which frame draws which screen, and which Figma component each component in
`src/ui/` is. It answers two questions: a frame or a component changed, what
code draws it; and which scenarios Figma lacks or has to spare.

The file is [High-fi Wireframes](https://www.figma.com/design/unteOMr3YYUIyBE6XF0AD6/Warframe).
Every screen is on the page "High-fi Wireframes", in eight sections, one for each
area of the app. Components are on the page "Design System". What was retired
goes to the page "Archive".

## Where each screen is

Each section holds one smaller section for each screen, whose title carries the
route. The frame "Index" (`1513:11341`), above them, links to all of them.

| Section          | Node         | Holds                                                                                                    |
| ---------------- | ------------ | -------------------------------------------------------------------------------------------------------- |
| 1 · Entry        | `661:4302`   | Start · Find your ID · Where to start · Connect                                                          |
| 2 · Catch up     | `1513:11277` | Catch up · Updates · What's new · What's new, a category                                                 |
| 3 · Star Chart   | `1513:11282` | Star Chart · Star Chart, a category · Locations                                                          |
| 4 · Search       | `1513:11286` | Search · Milestones reached · Mastery Rank goal · Advanced search                                        |
| 5 · Item         | `1513:11299` | Overview: by state, How to get and Keep it, Mods · Step by step: parts, Prime, weapons, companions, more |
| 6 · Profile      | `1513:11319` | Profile · Profile, Mastery Rank                                                                          |
| 7 · Over the app | `1513:11325` | First tour · The wait · Toasts · Archive updated · Unlocked                                              |
| 8 · Desktop app  | `1513:11337` | Desktop app                                                                                              |

A new frame goes in its screen's section. A new section also gets its line in
the Index.

## How to use it

- **A frame's link.** The address ends in `node-id=662-5177`. Search this page
  for `662:5177`, with a colon. If the id is a layer inside a frame, read its
  top frame first.
- **A component's change.** Find it under "Components": the screens it reaches
  are the ones to check.
- **A new frame, a retired one or a new component.** Change this page in the
  same piece of work, and the spec that names the frame.

Frames last compared with this page on 2026-12-24.

## Screens

### Start

- Route: `/`
- Code: `src/screens/onboarding/Onboarding.tsx`
- Spec: [01-onboarding](specs/01-onboarding.md)

| Frame | Node       |
| ----- | ---------- |
| Start | `661:4307` |

### Connect

- Route: `/connect`
- Code: `src/screens/connect/Connect.tsx`, `ConnectForm.tsx`
- Spec: [02-connect](specs/02-connect.md)

| Frame                            | Node        |
| -------------------------------- | ----------- |
| Onboarding                       | `661:4354`  |
| Onboarding — Loading             | `675:5392`  |
| Onboarding>Error                 | `662:6943`  |
| Onboarding>Error — Not found     | `1394:7918` |
| Onboarding>Error — Not answering | `1394:7989` |
| Onboarding>Error — Unreadable    | `1394:8060` |
| Onboarding>Error — Limited       | `1394:8131` |
| Connect — Demo                   | `764:4753`  |
| Connect — Reads note             | `864:5693`  |

### Find your ID

- Route: `/connect/find-your-id`
- Code: `src/screens/connect/FindId.tsx`
- Spec: [02-connect](specs/02-connect.md)

| Frame                     | Node       |
| ------------------------- | ---------- |
| Onboarding — Find your ID | `895:5723` |

### Where to start

- Route: `/features`
- Code: `src/screens/two-ways-in/TwoWaysIn.tsx`
- Spec: [03-two-ways-in](specs/03-two-ways-in.md)

| Frame                                         | Node       |
| --------------------------------------------- | ---------- |
| Where to start                                | `661:4591` |
| Where to start — Connected for the first time | `953:6536` |

### Catch up

- Route: `/catch-up`, no update chosen
- Code: `src/screens/resume/Resume.tsx`, `ResumePicker.tsx`
- Spec: [05-resume](specs/05-resume.md)

| Frame                          | Node       |
| ------------------------------ | ---------- |
| Catch up                       | `662:4709` |
| Catch up — From Where to start | `679:4734` |
| Catch up — No match            | `675:5461` |

### What's new

- Route: `/catch-up`, an update chosen
- Code: `src/screens/summary/Summary.tsx`
- Spec: [06-catch-up-summary](specs/06-catch-up-summary.md)

| Frame                            | Node       |
| -------------------------------- | ---------- |
| What's new                       | `662:4885` |
| What's new — From Where to start | `679:4789` |
| What's new — Nothing new         | `675:5527` |

### What's new, a category

- Route: `/catch-up/{category}`
- Code: `src/screens/summary/SummaryCategory.tsx`
- Spec: [06-catch-up-summary](specs/06-catch-up-summary.md)

| Frame                                   | Node        |
| --------------------------------------- | ----------- |
| What's new>Warframes                    | `662:5040`  |
| What's new>Warframes — To get           | `1072:7647` |
| What's new>Warframes — Mastered chosen  | `1072:7703` |
| What's new>Warframes — Beyond reach     | `675:5570`  |
| What's new>Warframes — All beyond reach | `1072:7822` |
| What's new>Warframes — Nothing to get   | `1072:7759` |
| What's new>Warframes — Nothing mastered | `1178:8780` |

### Updates

- Route: `/catch-up/updates`
- Code: `src/screens/summary/Updates.tsx`
- Spec: [06-catch-up-summary](specs/06-catch-up-summary.md)

| Frame                         | Node        |
| ----------------------------- | ----------- |
| What's new>Updates            | `662:6072`  |
| What's new>Updates — Selected | `982:6725`  |
| What's new>Updates — No match | `1394:8437` |

### Star Chart

- Route: `/system`
- Code: `src/screens/map/MapScreen.tsx`
- Spec: [07-map](specs/07-map.md)

| Frame                             | Node         |
| --------------------------------- | ------------ |
| Star Chart                        | `662:5177`   |
| Star Chart — Viewport             | `662:6188`   |
| Star Chart — Everything mastered  | `676:5988`   |
| Star Chart — Every place mastered | `1375:7916`  |
| Star Chart — Zoom 130%            | `1298:8454`  |
| Star Chart — Nothing to master    | `1461:9528`  |
| Star Chart — At 320 px            | `1530:11952` |
| Star Chart — Performance mode     | `1532:12027` |

### Star Chart, a category

- Route: `/system/{category}`
- Code: `src/screens/map/MapCategory.tsx`
- Spec: [07-map](specs/07-map.md)

| Frame                                   | Node         |
| --------------------------------------- | ------------ |
| Star Chart>Warframes                    | `662:6837`   |
| Star Chart>Warframes — Mastered chosen  | `676:6098`   |
| Star Chart>Warframes — Beyond reach     | `676:6158`   |
| Star Chart>Warframes — All beyond reach | `1078:7306`  |
| Star Chart>Warframes — Nothing to get   | `676:6220`   |
| Star Chart>Warframes — Nothing mastered | `676:6285`   |
| Star Chart>Warframes — Nothing new      | `676:6350`   |
| Star Chart>Warframes — View at 320 px   | `1526:11689` |

### Locations

- Route: `/system/places`
- Code: `src/screens/map/PlaceList.tsx`
- Spec: [07-map](specs/07-map.md)

| Frame                              | Node        |
| ---------------------------------- | ----------- |
| Locations — Origin                 | `1499:9668` |
| Locations — Tau                    | `1499:9941` |
| Locations — Search in both systems | `1504:9896` |
| Locations — New player             | `677:6385`  |
| Locations — Beyond reach           | `677:6512`  |
| Locations — No match               | `677:6457`  |

### Search

- Route: `/goals`
- Code: `src/screens/goals/Goals.tsx`, `GoalSearch.tsx`
- Spec: [08-goals](specs/08-goals.md)

| Frame                                    | Node        |
| ---------------------------------------- | ----------- |
| Search                                   | `662:4811`  |
| Search — Results                         | `675:5962`  |
| Search — No match                        | `675:5989`  |
| Search — Beyond reach                    | `675:6022`  |
| Search — Advanced search                 | `752:4545`  |
| Search — Next planet                     | `675:6088`  |
| Search — Every goal done                 | `675:6049`  |
| Search — Mastery Rank                    | `1001:7542` |
| Search — Mastery Rank — Test ready       | `1009:7199` |
| Search — Mastery Rank — Highest rank     | `1009:7275` |
| Search — Milestones                      | `1142:7324` |
| Search — Milestones — After The New War  | `1142:7408` |
| Search — Milestones — After Jade Shadows | `1142:7500` |
| Search — Milestones — After The Hex      | `1382:7860` |

### Milestones reached

- Route: `/goals/milestones`
- Code: `src/screens/goals/Milestones.tsx`
- Spec: [08-goals](specs/08-goals.md)

| Frame                     | Node        |
| ------------------------- | ----------- |
| Search>Milestones reached | `1165:8337` |

### Mastery Rank goal

- Route: `/goals/rank`
- Code: `src/screens/rank/RankScreen.tsx`
- Spec: [10-step-by-step](specs/10-step-by-step.md)

| Frame                                                       | Node        |
| ----------------------------------------------------------- | ----------- |
| Goal>Step by step — Mastery Rank                            | `1001:7231` |
| Goal>Step by step — Mastery Rank — Many to rank             | `1009:7703` |
| Goal>Step by step — Mastery Rank — Many to rank — All shown | `1495:9955` |
| Goal>Step by step — Mastery Rank — Nothing to rank          | `1009:7862` |
| Goal>Step by step — Mastery Rank — Test ready               | `1009:8025` |
| Goal>Step by step — Mastery Rank — Gilded note              | `1480:347`  |

### Advanced search

- Route: `/search`
- Code: `src/screens/search/AdvancedSearch.tsx`, `SearchPanel.tsx`
- Spec: [12-search](specs/12-search.md)

| Frame                             | Node        |
| --------------------------------- | ----------- |
| Advanced search — Filters closed  | `1404:8281` |
| Advanced search — Filters — Sheet | `1404:8339` |
| Advanced search — Filtered        | `753:5217`  |
| Advanced search — No match        | `753:5317`  |
| Advanced search — Place           | `928:5861`  |

### Item, Overview

- Route: `/item`
- Code: `src/screens/item/ItemScreen.tsx`
- Spec: [09-item-summary](specs/09-item-summary.md)

| Frame                                               | Node         |
| --------------------------------------------------- | ------------ |
| Item>Overview                                       | `662:5503`   |
| Item>Overview — Mastered                            | `677:6582`   |
| Item>Overview — Not obtained                        | `677:6640`   |
| Item>Overview — Not obtained Prime                  | `677:6694`   |
| Item>Overview — Collectible                         | `677:6750`   |
| Item>Overview — Quest                               | `1394:8466`  |
| Item>Overview — Game mode                           | `1394:8533`  |
| Item>Overview — No category                         | `1441:9447`  |
| Item>Overview — How to get, every kind of route     | `1445:9095`  |
| Item>Overview — Bounties name their hub             | `1492:9476`  |
| Item>Overview — Keep it                             | `1004:7902`  |
| Item>Overview — Keep it — One recipe mastered       | `1009:7045`  |
| Item>Overview — Keep it — Three recipes             | `1009:7167`  |
| Item>Overview — How to get row, Dojo research       | `928:5859`   |
| Item>Overview — How to get row that names a vendor  | `1263:7250`  |
| Item>Overview — Mod — Point Strike                  | `1156:9487`  |
| Item>Overview — Mod — Serration                     | `1156:9543`  |
| Item>Overview — Mod — Intensify                     | `1156:9599`  |
| Item>Overview — Mod — Infected Clip                 | `1156:9655`  |
| Item>Overview — Mod — Berserker Fury                | `1156:9711`  |
| Item>Overview — Mod — Hunter Adrenaline             | `1239:7362`  |
| Item>Overview — Mod — Acid Shells                   | `1239:7457`  |
| Item>Overview — Mod — Aerial Ace                    | `1239:7552`  |
| Item>Overview — Mod — Aura — Growing Power          | `1242:7907`  |
| Item>Overview — Mod — Lua challenge — Cunning Drift | `1242:8001`  |
| Item>Overview — Mod — No number — Truth's Flame     | `1246:7441`  |
| Item>Overview — View at 320 px                      | `1526:11615` |

### Item, Step by step

- Route: `/item?view=steps`
- Code: `src/screens/item/ItemScreen.tsx`, `src/screens/item/steps/`
- Spec: [10-step-by-step](specs/10-step-by-step.md)

| Frame                                                    | Node        |
| -------------------------------------------------------- | ----------- |
| Item>Step by step — Every part from one place            | `677:7827`  |
| Item>Step by step — Main blueprint from the Market       | `677:8135`  |
| Item>Step by step — One hub, different nodes or bounties | `677:8443`  |
| Item>Step by step — Every part from a different place    | `677:8763`  |
| Item>Step by step — No part in the drop tables           | `677:9075`  |
| Item>Step by step — Prime                                | `677:9379`  |
| Item>Step by step — Prime Vaulted                        | `677:9695`  |
| Item>Step by step — Prime Resurgence                     | `677:10011` |
| Item>Step by step — Kuva                                 | `677:10331` |
| Item>Step by step — Tenet                                | `677:12268` |
| Item>Step by step — Hound                                | `677:10748` |
| Item>Step by step — Kubrow                               | `677:11052` |
| Item>Step by step — Kavat                                | `677:11660` |
| Item>Step by step — Companion Special                    | `677:11356` |
| Item>Step by step — Predasite                            | `677:11964` |
| Item>Step by step — Prisma                               | `677:12568` |
| Item>Step by step — Quest                                | `677:12872` |
| Item>Step by step — Game mode                            | `1218:7661` |
| Item>Step by step — Locked                               | `677:13172` |
| Item>Step by step — Prerequisites met                    | `1218:7495` |
| Item>Step by step — Resource from any mission            | `979:6517`  |
| Item>Step by step — Built resource                       | `979:6676`  |
| Item>Step by step — Relic                                | `979:6915`  |
| Item>Step by step — Vaulted relic                        | `979:7074`  |
| Item>Step by step — Circuit reward                       | `979:7226`  |
| Item>Step by step — Enemy drop                           | `928:5860`  |
| Item>Step by step — Enemy drop after missions            | `1066:7245` |

### Profile

- Route: `/profile`
- Code: `src/screens/shell/Profile.tsx`
- Spec: [04-shell](specs/04-shell.md)

| Frame                                    | Node         |
| ---------------------------------------- | ------------ |
| Profile                                  | `662:4642`   |
| Profile — App                            | `819:48`     |
| Profile — App — Performance mode — On    | `1532:11963` |
| Profile — App — Installs on restart      | `913:5958`   |
| Profile — App — Check states             | `827:4748`   |
| Profile — Demo site                      | `1478:9324`  |
| Profile — Disconnect — Sheet             | `1404:8096`  |
| Profile — Stale read                     | `943:5889`   |
| Profile — Mastery Rank                   | `1004:7696`  |
| Profile — Mastery Rank — Many to rank    | `1009:7351`  |
| Profile — Mastery Rank — Nothing to rank | `1009:7440`  |
| Profile — Mastery Rank — Test ready      | `1009:7526`  |
| Profile — Mastery Rank — Highest rank    | `1009:7612`  |

### First tour

- Route: Over the shell
- Code: `src/screens/shell/Tour.tsx`
- Spec: [04-shell](specs/04-shell.md)

| Frame               | Node       |
| ------------------- | ---------- |
| Tour — 1 Star Chart | `1426:401` |
| Tour — 2 Catch up   | `1426:485` |
| Tour — 3 Search     | `1426:569` |
| Tour — 4 Profile    | `1426:653` |

### Notices and the wait

- Route: Over the shell
- Code: `src/screens/shell/ReadToast.tsx`, `News.tsx`, `Wait.tsx`
- Spec: [04-shell](specs/04-shell.md)

| Frame                                           | Node         |
| ----------------------------------------------- | ------------ |
| Toast — Connected                               | `943:6161`   |
| Toast — Updated                                 | `943:6079`   |
| Star Chart — Archive updated — Sheet            | `1415:11040` |
| Star Chart — Archive updated — One note — Sheet | `1358:7801`  |
| Star Chart — Unlocked — Milestone               | `1404:8419`  |
| Star Chart — Unlocked — Place                   | `1404:8531`  |
| Star Chart — Unlocked — Mastered                | `1404:8641`  |
| Star Chart — Unlocked — Mastery Rank            | `1404:8751`  |
| Star Chart — Unlocked — Several                 | `1404:8862`  |
| Wait — Between two screens                      | `1394:8202`  |

### Desktop app

- Route: Before the server answers
- Code: `desktop/src/`
- Spec: [13-desktop](specs/13-desktop.md)

| Frame                 | Node       |
| --------------------- | ---------- |
| Desktop — Starting    | `886:5808` |
| Desktop — Can't start | `764:5389` |

## Archived on 2026-12-24

On the Archive page: Goal>Step by step — Mastery Rank — Many to rank — More
opens (`1495:9764`), the approved proposal of the More chip as a link, now
drawn in Many to rank itself.

Two proposals the owner turned down: Locations — Origin — Empyrean Proxima open
(`1501:9850`), with folding sections, and Locations — Pom-2 PC (`1502:9843`), a
third option in the switch.

Replaced by the switch on Locations: Locations (`662:6528`), Systems
(`662:6556`), Systems — Beyond reach (`1078:7370`) and the component `System row`
(`465:310`). Search fields — Placeholders (`1504:10111`), the approved proposal of
the search fields' words, now in every frame that draws one.

## Archived on 2026-12-25

On the Archive page: Profile — App — Performance mode (`1532:11895`), the
approved proposal of the single row, now drawn in every Profile frame.

The section "Proposed · On and Off" (`1538:12033`): the switch (A) and the
unchosen views in grey, both approved and now in their components, next to the
two options turned down, B (Off goes dark) and C (On in colour).

Goal>Step by step — Mastery Rank — Test ready — Retry right away (Proposed)
(`1543:11958`), the approved proposal of the retry sentence, now in the six
Mastery Rank frames and in the `Rank overview` component.

## Archived on 2026-12-23

On the Archive page: Profile — Mastery Rank — Read note (`1482:372`), the
approved proposal of the read note, now drawn in every Profile frame.

## Archived on 2026-12-19

In the section "Retired — 2026-12-19" of the Archive page: Profile —
Disconnect, Star Chart — App updated and Advanced search, replaced by their
sheets; Profile — App — Motion settings, now in every Profile frame; and the
motion storyboards, replaced by the table in [ui.md](ui.md#what-moves). Star
Chart — App updated — Sheet (`1404:8159`), replaced by Star Chart — Archive
updated — Sheet. The four Tour frames with the
red border (`844:4776`, `844:5065`, `844:5354`, `844:5643`), and the
four with the longer words (`1424:403`, `1425:257`, `1424:484`, `1424:565`),
replaced by the ones under "First tour".

## Proposed, not in the code yet

Nothing.

## Iconography

The frame `1448:218` Iconography, on the page "Design System", draws every
interface icon with its one meaning, grouped as
[`iconography.md`](iconography.md) lists them. Its icons are the `Icon/*`
components of the Icons row in Atoms. A new icon goes into both before the
code.

## Components

"Screens" is read from the code: the screens that import the component, or a
component that holds it. The shell is on every screen under a tab.

| Code             | Figma                              | Node        | Screens                                                                                                                                                                                                                                      |
| ---------------- | ---------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alert`          | Alert                              | `947:159`   | Connect · Mastery Rank goal · Profile · Notices and the wait                                                                                                                                                                                 |
| `AppUpdated`     | App updated                        | `1358:270`  | Notices and the wait                                                                                                                                                                                                                         |
| `Badge`          | Badge                              | `461:628`   | Catch up · What's new · Updates · Star Chart · Locations · Systems · Search · Item, Overview · Item, Step by step                                                                                                                            |
| `BuiltInto`      | Built into                         | `1007:238`  | Item, Overview · Item, Step by step                                                                                                                                                                                                          |
| `Button`         | Button                             | `461:678`   | Start · Connect · Where to start · Catch up · What's new · Updates · Search · Advanced search · Profile · First tour · Notices and the wait                                                                                                  |
| `Checkbox`       | Checkbox                           | `461:686`   | Advanced search                                                                                                                                                                                                                              |
| `ChoiceCard`     | Choice card                        | `463:241`   | Connect · Where to start · Search                                                                                                                                                                                                            |
| `CompareBars`    | Compare bars                       | `1188:469`  | Item, Overview · Item, Step by step                                                                                                                                                                                                          |
| `ComponentRow`   | Component row                      | `465:477`   | Item, Step by step                                                                                                                                                                                                                           |
| `ControlRow`     | Control row                        | `1512:365`  | What's new, a category · Star Chart, a category · Item, Overview · Item, Step by step · Profile                                                                                                                                              |
| `Divider`        | Divider                            | `465:225`   | What's new · Star Chart · Locations · Search · Advanced search · Item, Overview · Item, Step by step · Profile                                                                                                                               |
| `ElementCombo`   | Element combo                      | `1163:229`  | Item, Overview · Item, Step by step                                                                                                                                                                                                          |
| `EmptyState`     | Empty state                        | `485:122`   | Catch up · What's new · What's new, a category · Updates · Star Chart, a category · Locations · Systems · Search · Mastery Rank goal · Advanced search · Profile                                                                             |
| `FeaturedCard`   | Featured card                      | `463:275`   | What's new · Star Chart                                                                                                                                                                                                                      |
| `Field`          | Field                              | `463:69`    | Connect                                                                                                                                                                                                                                      |
| `FilterChip`     | Filter chip                        | `751:542`   | Advanced search                                                                                                                                                                                                                              |
| `Header`         | Header                             | `306:1296`  | The shell · Connect · Where to start                                                                                                                                                                                                         |
| `ItemChip`       | Item chip                          | `1007:204`  | Mastery Rank goal · Item, Overview · Item, Step by step · Profile                                                                                                                                                                            |
| `ItemHero`       | Item hero                          | `465:522`   | Item, Overview · Item, Step by step                                                                                                                                                                                                          |
| `LevelLine`      | Level line                         | `1298:498`  | Profile                                                                                                                                                                                                                                      |
| `ListItem`       | List item                          | `651:5425`  | What's new · Star Chart · Search                                                                                                                                                                                                             |
| `LoadingCard`    | Loading card                       | `465:485`   | Connect · Notices and the wait                                                                                                                                                                                                               |
| `MilestoneRow`   | Milestone row                      | `1188:311`  | Milestones reached                                                                                                                                                                                                                           |
| `ModEffect`      | Mod effect                         | `1182:514`  | Item, Overview · Item, Step by step                                                                                                                                                                                                          |
| `ModOverview`    | Mod overview                       | `1182:361`  | Item, Overview · Item, Step by step                                                                                                                                                                                                          |
| `OnkkoLine`      | Onkko line                         | `461:751`   | Start · Connect · Where to start · Catch up · What's new · What's new, a category · Updates · Star Chart · Star Chart, a category · Locations · Systems · Search · Mastery Rank goal · Advanced search · Item, Overview · Item, Step by step |
| `PlaceCrumb`     | Place crumb                        | `465:316`   | Star Chart, a category · Item, Overview · Item, Step by step                                                                                                                                                                                 |
| `PlaceOverview`  | Place overview                     | `656:211`   | Star Chart                                                                                                                                                                                                                                   |
| `PlaceRow`       | Place row                          | `465:273`   | Locations                                                                                                                                                                                                                                    |
| `RouteLine`      | Route line                         | `1441:8843` | Item, Overview                                                                                                                                                                                                                               |
| `PlaceSwitcher`  | Place switcher                     | `656:186`   | Star Chart                                                                                                                                                                                                                                   |
| `RankCard`       | Rank card                          | `1007:407`  | Search                                                                                                                                                                                                                                       |
| `RankOverview`   | Rank overview                      | `1007:390`  | Mastery Rank goal · Profile                                                                                                                                                                                                                  |
| `SearchCard`     | Search card                        | `1518:438`  | Search                                                                                                                                                                                                                                       |
| `SearchField`    | Search field                       | `463:79`    | Catch up · Updates · Locations · Search · Advanced search                                                                                                                                                                                    |
| `SectionHeader`  | Section header                     | `466:150`   | Item, Step by step                                                                                                                                                                                                                           |
| `Segmented`      | Segmented                          | `463:98`    | What's new, a category · Locations · Star Chart, a category · Item, Overview · Item, Step by step                                                                                                                                            |
| `Sheet`          | Sheet handle, the grip on top      | `1403:283`  | Advanced search · Profile · Notices and the wait                                                                                                                                                                                             |
| `StepRow`        | Step row                           | `479:3620`  | Item, Step by step                                                                                                                                                                                                                           |
| `SuggestionList` | Suggestion list                    | `466:206`   | Search · Advanced search                                                                                                                                                                                                                     |
| `Switch`         | Switch                             | `1541:426`  | Profile                                                                                                                                                                                                                                      |
| `SuggestionRow`  | Suggestion row                     | `512:4420`  | Search · Advanced search                                                                                                                                                                                                                     |
| `SummaryRow`     | Summary row                        | `479:3589`  | What's new, a category · Star Chart, a category · Item, Overview · Item, Step by step                                                                                                                                                        |
| `Tab`            | Tab                                | `463:130`   | The shell                                                                                                                                                                                                                                    |
| `TabBar`         | Tab bar                            | `476:148`   | The shell                                                                                                                                                                                                                                    |
| `TopBar`         | Top bar                            | `652:132`   | The shell · Find your ID                                                                                                                                                                                                                     |
| `UpdateCard`     | Update card                        | `463:256`   | Catch up · Updates                                                                                                                                                                                                                           |
| `Unlock`         | Unlock hero `1403:281`, Unlock row | `1403:282`  | Notices and the wait                                                                                                                                                                                                                         |
| `WikiLink`       | Wiki link                          | `505:4322`  | Item, Step by step                                                                                                                                                                                                                           |
| `Wordmark`       | Wordmark                           | `461:745`   | The shell · Start · Connect · Where to start · Notices and the wait                                                                                                                                                                          |

These have no component of their own in Figma:

| Code           | Where Figma draws it                                              |
| -------------- | ----------------------------------------------------------------- |
| `BlueprintArt` | The art inside `Summary row`                                      |
| `GameIcon`     | The game art inside `List item`, `Item chip` and `Section header` |
| `Icon`         | The `Icon/*` components                                           |
| `List`         | The stack of `List item`                                          |
| `Orb`          | The sphere inside `Place row`, `Place overview` and `Place crumb` |
| `PlayerChip`   | The chip inside `Header`                                          |
| `ResultList`   | The stack of `Suggestion row` on the advanced search              |
| `RowDetail`    | The detail line inside `Step row`                                 |
| `RowProse`     | The wiki's passage inside `Step row`                              |
| `Timeline`     | The line that joins the `Step row`s                               |
| `Toast`        | `Alert`, State=Success, over a screen                             |

## What Figma lacks

Nothing known, as of 2026-12-24. Screens wider than 390 px are not drawn on
purpose: the width changes no content
([BR-39](business-rules.md#br-39--wider-than-the-frames-the-layout-follows-width-classes)).

## What Figma has to spare

The section "Site Map Logic" is the first sketch of the app's flow. The owner
keeps it (2026-12-18).

Retired to the page "Archive" on 2026-12-18: the first Item>Step by step
(`662:7143`), and, in "Retired components — 2026-12-18" (`1394:8615`), Date
menu, Done suggestions, Done row, Step section, Icon=Game, Featured card's
State=Open and Header's Logout and Modal.

Retired on 2026-12-21, in "Retired components — 2026-12-21" (`1456:13093`):
`Summary row`'s Kind=Place (`1265:270`), Kind=No art (`1265:278`) and
Kind=Route (`479:3588`), which How to get no longer uses since it draws
`Route line` (BR-90). `Summary row` keeps Blueprint and Component, as the code
does: a row with no art keeps its sunken ground.

## Nothing drawn loose

Since 2026-12-24 every frame places the component instead of drawing it by hand:
Segmented, Place crumb, Summary row, Featured card, Item hero, Mod overview, Mod
effect, Header, Rank overview, Control row and Search card had copies. A change to a component now reaches
every frame. Look for a loose copy after drawing a screen: a frame that carries a
component's name and is not an instance.

Code and frames were compared on 2026-12-24: every variable, text style and
component against `src/ui/`, and the words of its 155 screens against the app.
A figure in a frame (a count, a rank, an update) is a sample (BR-33), not a
difference.

Star Chart — At 320 px is the exception: its card and its two rows with a tag are
taken apart, since the app lays them out differently only when they do not fit.

Two things carry no style or variable on purpose: Star Chart — Zoom 130%, whose
text is scaled, and the brands' own colours in Connect — Demo. A place's colour
is data (`systems.yaml`), not a variable.

## Ids that no longer open

[`business-rules.md`](business-rules.md) still links the frames of the first
drafts, since deleted. The rule beside each one holds; only the link is dead.

`203:140`, `203:231`, `206:774`, `206:903`, `208:287`, `208:90`, `212:159`, `215:610`, `257:1124`, `257:653`, `264:388`, `269:364`, `270:1145`, `270:786`, `306:1456`, `312:199`, `320:758`, `323:689`, `337:806`, `339:1335`, `367:291`, `368:865`, `371:1183`, `372:1070`, `372:1394`, `372:350`, `372:355`, `382:1528`, `382:1864`, `382:452`, `385:498`, `396:1179`, `421:590`, `428:616`, `428:743`, `463:335`, `474:920`, `477:3022`.
