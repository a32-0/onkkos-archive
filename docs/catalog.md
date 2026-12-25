# What the app knows, and what it leaves out

Four questions decide what is in the app
([BR-84](business-rules.md#br-84--search-finds-what-has-a-known-source)): is it
an item of its own, is it for mastery or for playing, can it be had outside a
live event, and does a source say how. Honoria and Ephemera are in though they only show. This
page is the inventory of that rule: every kind of item in the app with its
label and how many there are, and every kind left out with the reason.

Everything starts in `@wfcd/items`, the game's own catalog
(`data/vendor/items.json`), and what that catalog lacks comes from the wiki
(`data/vendor/wiki-items.json`). The numbers count names, so an item filed
twice counts once.

## The labels

Each item in the app has one.

| Label      | What it means                                              | Where it comes from                                                      |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| Mastery    | Ranking it up gives mastery                                | `masteryWeights()`, which corrects `masterable` in `@wfcd/items` (BR-76) |
| Play       | The player uses it: mods, arcanes, relics, resources, gear | Everything that has neither of the others                                |
| Collection | It only shows: Honoria and Ephemera                        | `family` in `collectibles.ts`                                            |

The labels live on this page only. The screens keep their own groups (Primary,
Mods, Relics, Other), which the Group column gives.

## The reasons

| Reason            | What it means                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cosmetic          | Question 2: it only changes how something looks or sounds, or it is a scene or a minigame. `leftOutBy()` in `collectibles.ts` decides                                                      |
| Told elsewhere    | Question 1: the app has it, but not as an item: a part is on its item's page, a node on the Star Chart, a quest on its own page                                                            |
| Only for Standing | Question 2: it only turns into Standing, and no rank asks for it                                                                                                                           |
| Live event        | Question 3: an event's resource, or gear made from one or sold only in one                                                                                                                 |
| Withdrawn         | Question 3: the wiki lists it as currently unavailable                                                                                                                                     |
| Not an item       | Question 1: nothing the player gets on its own: an ability's weapon, a Warframe's companion, a mod set's bonus, a Focus node, an object built inside a quest, a Nightwave challenge        |
| No source         | Question 4: no source the app reads says how to get it. Many are internal names from the game's files or duplicates; a real item here needs a source in [`sources.yaml`](curated-files.md) |

Enemies are not counted: the app reads them only as places to get things from.

## Keeping it current

`pnpm content:update` rewrites the inventory on its own. After any other change
to `data/` or to what `collectibles.ts` lets in, run `pnpm data:catalog`; a test
fails until you do.

After a Warframe update, read the diff of this page. A new kind under "What the
app lists" needs a check that its label fits. A real item under "Every name
without a source" is the next one to complete.

## The names without a source, sorted

None of these has a page in the app or a result in Search. Some are still
mentioned by an item that uses them, as Octavia names the Mandachord's parts. This
is a review made by hand on 2026-12-20 against the wiki; the list at the end of
the page is the one that stays current. The review found 31 real items with a
source on the wiki; they entered the app the same day, through `sources.yaml`.

| Group                      | Names | What to do                                                           |
| -------------------------- | ----- | -------------------------------------------------------------------- |
| Comes with something else  | 46    | Nothing: the app tells the thing it comes with, or it is a base name |
| Can't be obtained any more | 30    | Nothing                                                              |
| Only for looks             | 12    | Nothing: BR-84 leaves cosmetics out                                  |
| Real, source not found     | 18    | Look again after the next update                                     |
| Not items                  | 281   | Nothing                                                              |

### Comes with something else

- A landing craft's or the Railjack's own gear: Carpet Bomb, Dreamers, Kahl Beacon, Med-Tower, Missile Battery, Omni, Orokin Eye, Override, Sentry Gun, Snow Globe, Vortex
- What the Helminth makes from resources: Bile, Biotics, Calx, Oxides, Pheromones, Synthetics
- A quest's own objects: Bioplasma, Mandachord Body, Mandachord Bridge, Mandachord Fret, Orokin Archive, Proof Fragment, Railjack Cephalon, Reliquary Key, Sacred Vessel
- The starting craft, the Railjack and the starting Amp: Liset, Railjack, Mote Brace, Mote Prism, Mote Scaffold
- A Warframe's or a mission's weapon: Corecracker, Thermian Rpg
- A base name whose real versions the app lists: A Fishing Spear, Archon Shard, Echo-Lure; Apoc, Carcinnox, Cryophon, Laith, Photor, Pulsar (the Railjack weapons by mark); Cosmic, Force, Phase and Vapor Specter Regiment (the Specters)

### Can't be obtained any more

- From events that ended: Alpha Corruptor, Beta Corruptor, Stable Corruptor, Ayatan Hemakara Sculpture, Cephalite Resonance, Corpus Cipher, Corpus Datamass, Nakak Pearls (back with Dog Days), Phasic Cells, Pyrus Essence, Rathuum Prisoner Coordinates, Scarlet Credits, Tethra Data Fragments, Trembera Essence, Zealot Derelict Code
- Replaced or removed: Delta Beacon, Gamma Beacon, Kappa Beacon, Omega Beacon, Vay Hek Nav Coordinate, Dna Stabilizers, Health Restore (Small), Helminth Ferocity, Pistol Ammo Box, Rifle Ammo Box, Shotgun Ammo Box, Sniper Ammo Box
- Never given, or not now: Cannonade, Primed Streamline, Resilient Focus

### Only for looks

Ember Prex, Garuda Prex, Protea Prex, Titania Prex, Vauban Prex, Festive
Interior Decorations, Spring Festival Interior Decorations, Glyph Prism, Grand
Finale, Ki'Teer Fireworks, Nai-Zhen Kubrow Collar, Starburst.

### Real, source not found

- Tau: Anarch Inductor, One Million Chips Stake, World Seeder Ephemera
- Duviri's fish, which the wiki only says live there: Haav, Inaak, Namaes, Seonn, Xiran
- The mod Energy Field, whose page lists no drop
- The nine Honoria in the list below

### Not items

The other 281: the 1999 chat's gifts and date scenes, past Nightwave creds and
acts, bundles of Endo, the Star Chart's old nav segments, the Railjack's hull
parts, placeholders, duplicates and names no page of the wiki explains.

## What the sources name and no catalog has

The list at the end of the page works the other way round: it takes every name
in the wiki's resources and vendors and in DE's drop tables, and keeps those no
catalog has. Cosmetics, boosters, pigments, currencies, parts and batches are
skipped. A new name there goes in the report of `pnpm content:update`.

Reviewed by hand on 2026-12-20. Thirty real items came out of it and entered
the app, with 93 Honoria the package left without a name. What remains is
nothing the app lacks:

- An old or shortened name of something the app has: Ancient Healer Specter
  (Ancient Protector Specter), Repelling Bastille (Enduring Bastille),
  Resonating Quake (Gaseous Quake), Sonic Fracture (Sonic Siphon), Exilus
  Adapter, Invigoration Segment, Health Restore, Aura Forma (Omni Forma),
  Voidrig Necramech, and the Honoria Entomologist, Kaith Tamer Of Duviri and On
  That Far Shore
- Removed from the game: Archwing Launcher Segment, DNA Stabilizer
- From an event: Encrypted Journal Fragment, Nakak Pearl, Scorched Beacon,
  Tethra Cipher, Tethra Shield Cipher
- A bundle, a service or a choice, not an item: Conclave Loadout Slot,
  Descendia Arcane Collection, Exceptional Sentient Core Conversion, Forma
  Bundle, Helminth Invigoration, Peely Pak, Relic Pack
- A general name whose real versions the app lists: Focus Lens, Riven Mod,
  Sisters of Parvos Token
- A quest's, a mission's or the player's first gear: Chroma Mark, Chroma
  Signal, Mote Amp, Power Cell
- Only for looks: Ballroom Simulacrum, Pigment

## Inventory

Written by `pnpm data:catalog`. Don't edit anything below this heading by hand.

### What the app lists

| Label      | Names     |
| ---------- | --------- |
| Mastery    | 823       |
| Play       | 3,448     |
| Collection | 335       |
| **All**    | **4,606** |

#### Mastery

| Group      | Kind             | Names | For example                               |
| ---------- | ---------------- | ----- | ----------------------------------------- |
| Archwing   | Archwing         | 33    | Agkuza, Amesha, Arbucep                   |
| Companions | Companions       | 39    | Adarza Kavat, Bhaira Hound, Carrier       |
| Melee      | Melee            | 239   | Ack & Brunt, Amanata, Amphis              |
| Other      | Amp              | 7     | Cantic Prism, Granmu Prism, Klamora Prism |
| Other      | Companion Weapon | 24    | Akaten, Artax, Batoten                    |
| Other      | Pistol           | 2     | Sporelacer, Vermisplicer                  |
| Primary    | Primary          | 199   | Acceltra, Acceltra Prime, Aeolak          |
| Secondary  | Secondary        | 157   | Acrid, Aegrit, Afuris                     |
| Warframes  | Necramech        | 2     | Bonewidow, Voidrig                        |
| Warframes  | Warframes        | 121   | Ash, Ash Prime, Atlas                     |

#### Play

| Group     | Kind                       | Names | For example                                                                    |
| --------- | -------------------------- | ----- | ------------------------------------------------------------------------------ |
| Arcanes   | Amp Arcane                 | 13    | Eternal Eradicate, Eternal Logistics, Eternal Onslaught                        |
| Arcanes   | Bow Arcane                 | 1     | Longbow Sharpshot                                                              |
| Arcanes   | Kitgun Arcane              | 8     | Pax Bolt, Pax Charge, Pax Seeker                                               |
| Arcanes   | Melee Arcane               | 13    | Melee Afflictions, Melee Animosity, Melee Assimilation                         |
| Arcanes   | Operator Arcane            | 23    | Emergence Dissipate, Emergence Renewed, Emergence Savior                       |
| Arcanes   | Primary Arcane             | 16    | Fractalized Reset, Primary Blight, Primary Bulwark                             |
| Arcanes   | Secondary Arcane           | 20    | Akimbo Slip Shot, Cascadia Accuracy, Cascadia Empowered                        |
| Arcanes   | Shotgun Arcane             | 1     | Shotgun Vendetta                                                               |
| Arcanes   | Tektolyst Artifact Arcane  | 5     | Zid-An Asheir, Zid-An Haras, Zid-An Osbok                                      |
| Arcanes   | Warframe Arcane            | 71    | Arcane Acceleration, Arcane Aegis, Arcane Agility                              |
| Arcanes   | Zaw Arcane                 | 8     | Exodia Brave, Exodia Contagion, Exodia Epidemic                                |
| Mods      | Arch-Gun Mod               | 39    | Ammo Chain, Archgun Ace, Automatic Trigger                                     |
| Mods      | Arch-Gun Riven Mod         | 1     | Archgun Riven Mod                                                              |
| Mods      | Arch-Melee Mod             | 22    | Astral Autopsy, Astral Slash, Blazing Steel                                    |
| Mods      | Archwing Mod               | 14    | Afterburner, Argon Plating, Auxiliary Power                                    |
| Mods      | Companion Mod              | 159   | Accelerated Deflection, Acidic Spittle, Aerial Bond                            |
| Mods      | Companion Weapon Riven Mod | 1     | Companion Weapon Riven Mod                                                     |
| Mods      | K-Drive Mod                | 22    | Air Time, Bomb The Landin', Cold Arrival                                       |
| Mods      | Kitgun Riven Mod           | 1     | Kitgun Riven Mod                                                               |
| Mods      | Melee Mod                  | 134   | Amalgam Furax Body Count, Amalgam Organ Shatter, Amalgam Ripkas True Steel     |
| Mods      | Melee Riven Mod            | 1     | Melee Riven Mod                                                                |
| Mods      | Necramech Mod              | 27    | Necramech Augur, Necramech Aviator, Necramech Blitz                            |
| Mods      | Parazon Mod                | 40    | Anti-V, Auto Breach, Blood For Ammo                                            |
| Mods      | Peculiar Mod               | 4     | Peculiar Audience, Peculiar Bloom, Peculiar End                                |
| Mods      | Pistol Riven Mod           | 1     | Pistol Riven Mod                                                               |
| Mods      | Plexus Mod                 | 49    | Artillery Cheap Shot, Battle Forge, Battle Stations                            |
| Mods      | Posture Mod                | 6     | Assassin Posture, Balanced Posture, Elusive Posture                            |
| Mods      | Primary Mod                | 179   | Adhesive Blast, Aerial Ace, Aero Agility                                       |
| Mods      | Rifle Riven Mod            | 1     | Rifle Riven Mod                                                                |
| Mods      | Secondary Mod              | 137   | Accelerated Isotope, Air Recon, Amalgam Barrel Diffusion                       |
| Mods      | Shotgun Mod                | 93    | Accelerated Blast, Acid Shells, Amalgam Shotgun Barrage                        |
| Mods      | Shotgun Riven Mod          | 1     | Shotgun Riven Mod                                                              |
| Mods      | Stance Mod                 | 79    | Argent Scourge, Astral Twilight, Atlantis Vulcan                               |
| Mods      | Tektolyst Artifact Mod     | 20    | Da-Ren, Empazu-Shol, Esti Vel-Ikha                                             |
| Mods      | Transmutation Mod          | 3     | Madurai Transmute Core, Naramon Transmute Core, Vazarin Transmute Core         |
| Mods      | Warframe Mod               | 405   | Abating Link, Abundant Mutation, Accumulating Whipclaw                         |
| Mods      | Zaw Riven Mod              | 1     | Zaw Riven Mod                                                                  |
| Other     | Alloy                      | 4     | Auroxium Alloy, Coprite Alloy, Fersteel Alloy                                  |
| Other     | Amp                        | 14    | Anspatha Brace, Certus Brace, Clapkra Brace                                    |
| Other     | Arcane helmet              | 27    | Arcane Aura Helmet, Arcane Aurora Helmet, Arcane Avalon Helmet                 |
| Other     | Ayatan Sculpture           | 10    | Ayatan Anasa Sculpture, Ayatan Ayr Sculpture, Ayatan Chattraka Sculpture       |
| Other     | Ayatan Star                | 2     | Ayatan Amber Star, Ayatan Cyan Star                                            |
| Other     | Cut Gem                    | 12    | Cabochon Embolos, Faceted Tiametrite, Goblite Tears                            |
| Other     | Eidolon Shard              | 4     | Brilliant Eidolon Shard, Eidolon Shard, Radiant Eidolon Shard                  |
| Other     | Extractor                  | 4     | Distilling Extractor, Distilling Extractor Prime, Titan Extractor              |
| Other     | Fish                       | 55    | Amniophysi, Aquapulmo, Barbisteo                                               |
| Other     | Fish Bait                  | 4     | Fass Residue, Processed Fass Residue, Processed Vome Residue                   |
| Other     | Fish Part                  | 46    | Ariette Scale, Benign Infested Tumor, Biotic Filter                            |
| Other     | Focus Lens                 | 20    | Eidolon Madurai Lens, Eidolon Naramon Lens, Eidolon Unairu Lens                |
| Other     | Gear                       | 115   | Adrenal Stim, Advanced Nosam Cutter, Air Support Charges                       |
| Other     | Incarnon Genesis           | 45    | Ack & Brunt Incarnon Genesis, Angstrum Incarnon Genesis, Anku Incarnon Genesis |
| Other     | K-Drive Component          | 15    | Arc Twelve, Beaky, Coldfusor                                                   |
| Other     | Key                        | 7     | Abyssal Beacon, Baro Void-Signal, Enter Nihil's Oubliette                      |
| Other     | Kitgun Component           | 24    | Bashrack, Bellows, Brash                                                       |
| Other     | Misc                       | 34    | Amber Archon Shard, Apexis Gouger, Azure Archon Shard                          |
| Other     | Orbiter                    | 6     | Mantis, Nightwave, Parallax                                                    |
| Other     | Pet Parts                  | 16    | Adra Mutagen, Arioli Mutagen, Chiten Mutagen                                   |
| Other     | Pet Resource               | 30    | Adlet Core, Aegron Gyro, Alcrom Core                                           |
| Other     | Pistol                     | 6     | Arcroid, Macro Arcroid, Macro Thymoid                                          |
| Other     | Railjack weapon            | 144   | Apoc Mk I, Apoc Mk Ii, Apoc Mk Iii                                             |
| Other     | Ship Segment               | 15    | Arsenal Segment, Comms Segment, Foundry Segment                                |
| Other     | Tektolyst Artifact         | 5     | Cogron, Lorak, Nidri                                                           |
| Other     | Zaw Component              | 26    | Ekwana Ii Jai, Ekwana Ii Ruhang, Ekwana Jai                                    |
| Relics    | Relic                      | 839   | Axi A1 Relic, Axi A10 Relic, Axi A11 Relic                                     |
| Resources | Gem                        | 44    | Adramal Alloy, Adramalium, Amarast                                             |
| Resources | Plant                      | 11    | Dusklight Sarracenia, Frostleaf, Lunar Pitcher                                 |
| Resources | Resource                   | 245   | 35mm Film, Advances Debt-Bond, Aggristone                                      |

#### Collection

| Group | Kind     | Names | For example                                                        |
| ----- | -------- | ----- | ------------------------------------------------------------------ |
| Other | Ephemera | 110   | Aspirus Apex Ephemera, Aspirus Emergent Ephemera, Aspirus Ephemera |
| Other | Honoria  | 225   | 90's Kid Honoria, Abyssal Thorn Honoria, Ack-Ack Honoria           |

### What the app leaves out

| Reason            | Category   | Kind                   | Names | For example                                                                                     |
| ----------------- | ---------- | ---------------------- | ----- | ----------------------------------------------------------------------------------------------- |
| Cosmetic          | Gear       | Gear                   | 1     | Eros Arrow Skin                                                                                 |
| Cosmetic          | Glyphs     | Glyph                  | 1,728 | -Chroma- Prime Partner Glyph, 13angtv Glyph, 1999 Drippy Glyph                                  |
| Cosmetic          | Misc       | Captura                | 220   | Albrecht's Archive Scene, Albrecht's Bureau Scene, Amaryn's Retreat Scene                       |
| Cosmetic          | Misc       | Misc                   | 72    | 10th Anniversary Login Music, 16-Bit Girls With Machine Guns, A Byte-Sized Adventure            |
| Cosmetic          | Misc       | Simulacrum             | 15    | Ambulas Arena Simulacrum, Dangerroomtile, Grineer Asteroid Simulacrum                           |
| Cosmetic          | Sigils     | Sigil                  | 342   | 10 Year Anniversary Community Sigil, 2-For-1 Sigil, Accord Sigil                                |
| Cosmetic          | Skins      | Arcade Minigame Unlock | 5     | Caliber Chicks 2 Ludoplex Rom, Frame Fighter, Happy Zephyr                                      |
| Cosmetic          | Skins      | Color Palette          | 72    | Accessibility, Agony, Bastille                                                                  |
| Cosmetic          | Skins      | Emotes                 | 146   | Agree, Amir Gemini Emote, Another Level                                                         |
| Cosmetic          | Skins      | Fur Color              | 143   | Alad Blue, Alchemy Black, Ambulas Black                                                         |
| Cosmetic          | Skins      | Fur Pattern            | 35    | Arklut Fur Pattern, Atrox Fur Pattern, Brindle Fur Pattern                                      |
| Cosmetic          | Skins      | Glyph                  | 2     | Carry The Fire With Sprite!, Ph_glyph                                                           |
| Cosmetic          | Skins      | Misc                   | 16    | Baro's Relay Ticket, Eidolon Rain, Forests Of Terra                                             |
| Cosmetic          | Skins      | Note Packs             | 10    | Adau Instruments, Alpha Instruments, Beta Instruments                                           |
| Cosmetic          | Skins      | Ship Decoration        | 1,577 | A Lost Time, A New Beginning, A New Empire                                                      |
| Cosmetic          | Skins      | Skin                   | 4,246 | 17173 Emblem, Abbera Prime Syandana, Abrasys Day Of The Dead Syandana                           |
| Cosmetic          | Skins      | Skins                  | 4     | Dual Swords Stavika Skin, Laika Hound Skin, Orison Two-Handed Nikana Skin                       |
| Cosmetic          | Skins      | Syandana               | 6     | Cycuta Prime Syandana, Izvara Syandana, Nelumbo Syandana                                        |
| Cosmetic          | Skins      | Theme Background       | 15    | Baruuk Background, Conquera Background, Corpus Background                                       |
| Cosmetic          | Skins      | Theme Sound            | 4     | Corpus Sounds, Legacy Sounds, Vitruvian Sounds                                                  |
| Cosmetic          | Skins      | Themes                 | 50    | Baruuk Theme, Conquera Theme, Controllera                                                       |
| Told elsewhere    | Components | Components             | 52    | Aegis, Avionics, Barrel                                                                         |
| Told elsewhere    | Node       | Node                   | 276   | Abaddon, Acheron, Adaro                                                                         |
| Told elsewhere    | Quests     | Key                    | 43    | A Man Of Few Words, Angels Of The Zariman, Apostasy Prologue                                    |
| Not an item       | Misc       | Equipment Adapter      | 1     | Test Forma                                                                                      |
| Not an item       | Misc       | Exalted Weapon         | 36    | Arquebex, Artemis Bow, Artemis Bow Prime                                                        |
| Not an item       | Misc       | Key                    | 3     | Limbo Chassis Theorem, Limbo Neuroptics Theorem, Limbo Systems Theorem                          |
| Not an item       | Misc       | Misc                   | 1     | Jahu Gargoyle                                                                                   |
| Not an item       | Misc       | Nightwave Challenge    | 215   | Accelerator, Agent, Air It Out                                                                  |
| Not an item       | Mods       | Focus Way              | 101   | Affinity Spike, Amp Spike, Astral Cut                                                           |
| Not an item       | Mods       | Mod Set Mod            | 20    | Alliancesetmod, Amarsetmod, Ashensetmod                                                         |
| Not an item       | Pets       | Warframe               | 3     | Laika, Venari, Venari Prime                                                                     |
| Not an item       | Quests     | Key                    | 7     | Hidden Messages, Mutalist Alad V Assassinate, Patient Zero                                      |
| Not an item       | Warframes  | Warframe               | 2     | Helminth, Orion & Sirius                                                                        |
| Only for Standing | Misc       | Conservation Tag       | 54    | Alpine Monitor Sawgaw Tag, Amethyst Nexifera Tag, Ashen Kuaka Tag                               |
| Only for Standing | Misc       | Medallion              | 27    | Autoshareddogtag, Bountiful Seed, Datum                                                         |
| Live event        | Gear       | Gear                   | 7     | Alpha Corruptor, Beta Corruptor, Fomorian Disruptor                                             |
| Live event        | Misc       | Currency               | 1     | Scarlet Credits                                                                                 |
| Live event        | Misc       | Eidolon Shard          | 1     | Hemocyte Cystolith                                                                              |
| Live event        | Misc       | Misc                   | 13    | Alpha Corruptor, Beta Corruptor, Delta Beacon                                                   |
| Live event        | Misc       | Resource               | 1     | Omega Isotope                                                                                   |
| Live event        | Resources  | Resource               | 12    | Corpus Cipher, Corpus Datamass, Cryptographic Alu                                               |
| Withdrawn         | Gear       | Gear                   | 3     | Faithful Void Offering, Humble Void Offering, Passionate Void Offering                          |
| Withdrawn         | Misc       | Misc                   | 1     | Zealot Derelict Code                                                                            |
| Withdrawn         | Resources  | Resource               | 9     | Bracoid, Cephalite Resonance, Copernics                                                         |
| No source         | Arcanes    | Arcane                 | 7     | Arcane Defense, Arcane Detoxifier, Arcane Liquid                                                |
| No source         | Fish       | Fish                   | 6     | Haav, Inaak, Namaes                                                                             |
| No source         | Gear       | Gear                   | 31    | A Fishing Spear, Beckonsnare, Carpet Bomb                                                       |
| No source         | Gear       | Key                    | 1     | Sacred Vessel                                                                                   |
| No source         | Gear       | Specter                | 4     | Cosmic Specter Regiment, Force Specter Regiment, Phase Specter Regiment                         |
| No source         | Honoria    | Honorium               | 12    | Busy Monologuing Honoria, Butterfingers Honoria, By Tenno, For Tenno Honoria                    |
| No source         | Misc       | Amp                    | 3     | Mote Brace, Mote Prism, Mote Scaffold                                                           |
| No source         | Misc       | Ayatan Sculpture       | 2     | Ayatan Hemakara Sculpture, Orofusexf                                                            |
| No source         | Misc       | Boosters               | 3     | Affinityboosterstoreitem, Moddropchanceboosterstoreitem, Resourcedropchanceboosterstoreitem     |
| No source         | Misc       | Equipment Adapter      | 2     | Additional Mod Config Slot For This Item, Utilityunlocker                                       |
| No source         | Misc       | Extractor              | 3     | Festive Interior Decorations, Prisma Niroda Extractor, Spring Festival Interior Decorations     |
| No source         | Misc       | Fish Part              | 5     | Haav, Inaak, Namaes                                                                             |
| No source         | Misc       | Focus Lens             | 1     | Greater Focus Lens                                                                              |
| No source         | Misc       | Key                    | 5     | Corpus Void Key, Jordas Golem Assassinate, Mandachord Body                                      |
| No source         | Misc       | Kitgun Riven Mod       | 1     | Rawmodularpistolrandommod                                                                       |
| No source         | Misc       | Melee Riven Mod        | 1     | Rawmeleerandommod                                                                               |
| No source         | Misc       | Misc                   | 128   | "Circle Of Comrades" Series On Vhs, Amir's Collapsed Underground Date, Amir's Orbit Arcade Date |
| No source         | Misc       | Orbiter                | 2     | Liset, Railjack                                                                                 |
| No source         | Misc       | Pet Collar             | 1     | Nai-Zhen Kubrow Collar                                                                          |
| No source         | Misc       | Pet Resource           | 1     | Dna Stabilizers                                                                                 |
| No source         | Misc       | Pistol                 | 2     | Sidearm, Smaller Is Bigger                                                                      |
| No source         | Misc       | Pistol Riven Mod       | 1     | Rawpistolrandommod                                                                              |
| No source         | Misc       | Resource               | 53    | Alertfusionbundlelarge, Alertfusionbundlemedium, Alertfusionbundlesmall                         |
| No source         | Misc       | Rifle                  | 3     | Hands Full, Mow Them Down, Rifle Offense                                                        |
| No source         | Misc       | Rifle Riven Mod        | 1     | Rawriflerandommod                                                                               |
| No source         | Misc       | Ship Segment           | 38    | Advanced Cephalon Segment, Alerts Segment, Auxiliary Forma Crucible                             |
| No source         | Misc       | Shotgun                | 1     | Shotgun Offense                                                                                 |
| No source         | Misc       | Shotgun Riven Mod      | 1     | Rawshotgunrandommod                                                                             |
| No source         | Misc       | Skin                   | 1     | Additional Appearance Config Slot For This Item                                                 |
| No source         | Misc       | Warframe               | 1     | Corecracker                                                                                     |
| No source         | Misc       | Zaw Riven Mod          | 1     | Rawmodularmeleerandommod                                                                        |
| No source         | Mods       | Arch-Gun Mod           | 1     | Primed Electrified Barrel                                                                       |
| No source         | Mods       | Archwing Mod           | 1     | Energy Field                                                                                    |
| No source         | Mods       | Companion Mod          | 1     | Helminth Ferocity                                                                               |
| No source         | Mods       | K-Drive Mod            | 1     | Fizzbang Flourish                                                                               |
| No source         | Mods       | Melee Mod              | 2     | Air Martial, Harrowed Hook                                                                      |
| No source         | Mods       | Necramech Mod          | 1     | Necramech Stamina                                                                               |
| No source         | Mods       | Plexus Mod             | 1     | Unfused Artifact                                                                                |
| No source         | Mods       | Primary Mod            | 1     | Primed Charged Chamber                                                                          |
| No source         | Mods       | Railjack Mod           | 1     | Unfused Artifact                                                                                |
| No source         | Mods       | Secondary Mod          | 2     | Cannonade, Soaring Truth                                                                        |
| No source         | Mods       | Shotgun Mod            | 1     | Primed Blunderbuss                                                                              |
| No source         | Mods       | Tektolyst Artifact Mod | 1     | Sampleantiqueupgrade                                                                            |
| No source         | Mods       | Transmutation Mod      | 1     | Transmute Core                                                                                  |
| No source         | Mods       | Warframe Mod           | 3     | Primed Fast Deflection, Primed Streamline, Resilient Focus                                      |
| No source         | Railjack   | Railjack Turret        | 6     | Apoc, Bahul Decoy, Carcinnox                                                                    |
| No source         | Railjack   | Shotgun                | 2     | Cryophon, Laith                                                                                 |
| No source         | Relics     | Relic                  | 7     | Axi Relic, Lith Relic, Meso Relic                                                               |
| No source         | Resources  | Plant                  | 4     | Cerulean Fungus Extract, Ghost Brush Extract, Plantitem                                         |
| No source         | Resources  | Resource               | 15    | Anarch Inductor, Bioplasma, Entratifragmentbase                                                 |
| No source         | Skins      | Skin                   | 1     | World Seeder Ephemera                                                                           |

### Every name without a source

- **Arcane** (Arcanes): Arcane Defense, Arcane Detoxifier, Arcane Liquid, Arcane Protection, Arcane Shield, Arcane Survival, Arcane Temperance
- **Fish** (Fish): Haav, Inaak, Namaes, Seonn, Stocking, Xiran
- **Gear** (Gear): A Fishing Spear, Beckonsnare, Carpet Bomb, Corrupted Heavy Gunner Specter, Desert Skate Specter, Dreamers, Echo-Lure, Glyph Prism, Grand Finale, Health Restore (Small), Kahl Beacon, Ki'Teer Fireworks, Med-Tower, Missile Battery, Nexifera Echo-Lure, Nexifera Pheromone Gland, Omni, Orokin Eye, Override, Pistol Ammo Box, Railjack Recall, Rifle Ammo Box, Scorpion Specter, Sentry Gun, Shield Restore (Small), Shotgun Ammo Box, Sniper Ammo Box, Snow Globe, Starburst, Thermian Rpg, Vortex
- **Key** (Gear): Sacred Vessel
- **Specter** (Gear): Cosmic Specter Regiment, Force Specter Regiment, Phase Specter Regiment, Vapor Specter Regiment
- **Honorium** (Honoria): Busy Monologuing Honoria, Butterfingers Honoria, By Tenno, For Tenno Honoria, Conquera Honoria, Honoria, Legally Distinct Honoria, Moon Devourer Honoria, Railmaker Honoria, Taubound Honoria, The Haunted Honoria, The Legend Of The Void Honoria, Tried And True Honoria.
- **Amp** (Misc): Mote Brace, Mote Prism, Mote Scaffold
- **Ayatan Sculpture** (Misc): Ayatan Hemakara Sculpture, Orofusexf
- **Boosters** (Misc): Affinityboosterstoreitem, Moddropchanceboosterstoreitem, Resourcedropchanceboosterstoreitem
- **Equipment Adapter** (Misc): Additional Mod Config Slot For This Item, Utilityunlocker
- **Extractor** (Misc): Festive Interior Decorations, Prisma Niroda Extractor, Spring Festival Interior Decorations
- **Fish Part** (Misc): Haav, Inaak, Namaes, Seonn, Xiran
- **Focus Lens** (Misc): Greater Focus Lens
- **Key** (Misc): Corpus Void Key, Jordas Golem Assassinate, Mandachord Body, Mandachord Bridge, Mandachord Fret
- **Kitgun Riven Mod** (Misc): Rawmodularpistolrandommod
- **Melee Riven Mod** (Misc): Rawmeleerandommod
- **Misc** (Misc): "Circle Of Comrades" Series On Vhs, Amir's Collapsed Underground Date, Amir's Orbit Arcade Date, Amir's Playplace Date, Amir's Shockwave Cred, Amir's Summer Terrace Date, Amir's Tech Titans Store Date, Aoi's Fall Date, Aoi's Orbit Arcade Date, Aoi's Solstice Square Date, Aoi's Summer Terrace Date, Aoi's Winter Date, Archon Shard, Arthur's Orbit Arcade Date, Arthur's Roundtable Date, Arthur's Summer Tenements Date, Arthur's Summer Terrace Date, Arthur's Winter Date, Bile, Biotics, Calx, Crystal Cred, Eleanor's Fall Date, Eleanor's Playplace Date, Eleanor's Roundtable Date, Eleanor's Summer Terrace Date, Eleanor's Zoological Gardens Date, Ember Prex, Emissary Cred, File-A-Style Binder, File-A-Style Coffee Cups, File-A-Style Deluxe Calculator, File-A-Style Highlighters, File-A-Style Insta-Print Poster, File-A-Style Mouse Pad, File-A-Style Notepad, File-A-Style Office Phone, File-A-Style Pencils, File-A-Style Pens, File-A-Style Sticky Notes, Garuda Prex, Green Gorilla Propane Tank, Intermission I Cred, Intermission Ii Cred, Intermission Iii Cred, K.A.H. Game Monitor, K.A.H. Game System, Kinebasik Assorted Roadsigns, Kinebasik Asst. Metal Keychains, Kinebasik Bicycle, Kinebasik Cardboard Box, Kinebasik Coffee Mug, Kinebasik Fire Extinguisher, Kinebasik Gas Can (Large), Kinebasik Gas Can (Small), Kinebasik Hanging Planter, Kinebasik Medical Kit, Kinebasik Metal Lunch Box, Kinebasik Paper Party Hats, Kinebasik Pillows, Kinebasik Pizza Boxes, Kinekitchen Coffee Machine, Kinekitchen Microwave, Kinekitchen Toaster, Kinekitchen Toaster Oven, Kinemagik! Boom Box, Kinemagik! Party Light, Kinemagik! Portable Tv, Kinemagik! Wireless Headphones, Kinemantik 256 Gpu, Kinemantik 840hd Tv, Kinemantik A/V Receiver, Kinemantik Announce, Kinemantik Cellphone, Kinemantik Digital Phone, Kinemantik Digital Video Camera, Kinemantik Hockey Table, Kinemantik Speaker, Kinemantik Speaker System, Last Chance Offerings, Lettie's Collapsed Underground Date, Lettie's Solstice Square Date, Lettie's Subway Junction Date, Lettie's Summer Tenements Date, Lettie's Zoological Gardens Date, Libraryscannerupgrade, Loaned Weapons, Nakak Pearls, Nora's Choice Cred, Nora's Mix Vol. 1 Cred, Nora's Mix Vol. 2 Cred, Nora's Mix Vol. 3 Cred, Nora's Mix Vol. 4 Cred, Nora's Mix Vol. 5 Cred, Nora's Mix Vol. 6 Cred, Nora's Mix Vol. 7 Cred, Nora's Mix Vol. 8 Cred, Nora's Mix Vol. 9 Cred, Nora's Mix: Dreams Of The Dead Cred, Nora's Mix: Time Tempests Cred, On-Lyne: The Boys R Back, One Million Chips Stake, Orokin Archive, Orokincatalystblueprint, Orokinreactorblueprint, Owned Peely Pak, Oxides, Pheromones, Proof Fragment, Protea Prex, Quincy's Central Subway Date, Quincy's Fall Date, Quincy's Roundtable Date, Quincy's Spring Date, Quincy's Summer Terrace Date, Sentient Appetite, Solarisminingtoolupgrade, Synthetics, Technocyte Coda Token, The Scooticle, Titania Prex, Tnwarchonitembase, Unlock Arbitrations, Varzia's Offerings, Varzia's Offerings - Part 2, Vauban Prex, Vay Hek Nav Coordinate, Wolf Cred
- **Orbiter** (Misc): Liset, Railjack
- **Pet Collar** (Misc): Nai-Zhen Kubrow Collar
- **Pet Resource** (Misc): Dna Stabilizers
- **Pistol** (Misc): Sidearm, Smaller Is Bigger
- **Pistol Riven Mod** (Misc): Rawpistolrandommod
- **Resource** (Misc): Alertfusionbundlelarge, Alertfusionbundlemedium, Alertfusionbundlesmall, Alertrewardfusionbundle, Cetustieraendocommon, Cetustieraendouncommon, Cetustierbendocommon, Cetustierbendouncommon, Cetustiercendouncommon, Cetustierdendouncommon, Circuitrepeatablenormalfusionbundle, Circuitrepeatablesteelpathfusionbundle, Circuitsilvernormalfusionbundle, Circuitsilversteelpathfusionbundle, Commonfusionbundle, Deepspacecommonavionicsendo, Deepspaceuncommonavionicsendo, Earthcommonavionicsendo, Earthuncommonavionicsendo, Elementary, My Dear, Elitealertfusionbundlelarge, Elitealertfusionbundlemedium, Elitealertfusionbundlesmall, Endojackpotbundle, Evergreenloginrewardfusionbundle, Junctionrewardnpfusionbundlea, Junctionrewardnpfusionbundleb, Loginrewardfusionbundle, Markettier1crewshipfusionbundle, Markettier1fusionbundle, Markettier2crewshipfusionbundle, Markettier2fusionbundle, Markettier3crewshipfusionbundle, Markettier3fusionbundle, Mpvdualpackfusionbundle, Mpvlegendssplitpackfusionbundle, Mpvsinglepackfusionbundle, Nightwatchfusionbundle, Purgatoryblacktokenfusionbundle, Purgatorybluetokenfusionbundle, Purgatorygoldtokenfusionbundle, Railjackendotieralarge, Railjackendotierasmall, Railjackendotierblarge, Railjackendotierbsmall, Railjackendotierclarge, Railjackendotiercsmall, Railjackendotierdlarge, Railjackendotierdsmall, Rarefusionbundle, Saturncommonavionicsendo, Saturnuncommonavionicsendo, Uncommonfusionbundle
- **Rifle** (Misc): Hands Full, Mow Them Down, Rifle Offense
- **Rifle Riven Mod** (Misc): Rawriflerandommod
- **Ship Segment** (Misc): Advanced Cephalon Segment, Alerts Segment, Auxiliary Forma Crucible, Ceres Nav Segment, Clan Segment, Earth Nav Segment, Engine Cowling, Engine Cowling Repairs, Eris Mortem Nav Segment, Europa Nav Segment, Fuselage, Fuselage Repairs, Galleon Nav Coordinates, Jupiter Nav Segment, Market Tier 1 Segment, Market Tier 2 Segment, Mars Nav Segment, Mod Fusion Segment, Mod Transmute Segment, Neptune Nav Segment, Phobos Nav Segment, Pluto Nav Segment, Port Nacelle, Port Nacelle Repairs, Propulsion Systems, Propulsion Systems Repairs, Railjack Cephalon, Reliquary Key, Saturn Nav Segment, Sedna Nav Segment, Shipfeatureitem, Star Chart Segment, Starboard Nacelle, Starboard Nacelle Repairs, Tail Section, Tail Section Repairs, Uranus Nav Segment, Venus Nav Segment
- **Shotgun** (Misc): Shotgun Offense
- **Shotgun Riven Mod** (Misc): Rawshotgunrandommod
- **Skin** (Misc): Additional Appearance Config Slot For This Item
- **Warframe** (Misc): Corecracker
- **Zaw Riven Mod** (Misc): Rawmodularmeleerandommod
- **Arch-Gun Mod** (Mods): Primed Electrified Barrel
- **Archwing Mod** (Mods): Energy Field
- **Companion Mod** (Mods): Helminth Ferocity
- **K-Drive Mod** (Mods): Fizzbang Flourish
- **Melee Mod** (Mods): Air Martial, Harrowed Hook
- **Necramech Mod** (Mods): Necramech Stamina
- **Plexus Mod** (Mods): Unfused Artifact
- **Primary Mod** (Mods): Primed Charged Chamber
- **Railjack Mod** (Mods): Unfused Artifact
- **Secondary Mod** (Mods): Cannonade, Soaring Truth
- **Shotgun Mod** (Mods): Primed Blunderbuss
- **Tektolyst Artifact Mod** (Mods): Sampleantiqueupgrade
- **Transmutation Mod** (Mods): Transmute Core
- **Warframe Mod** (Mods): Primed Fast Deflection, Primed Streamline, Resilient Focus
- **Railjack Turret** (Railjack): Apoc, Bahul Decoy, Carcinnox, Jasvin Smoke, Photor, Pulsar
- **Shotgun** (Railjack): Cryophon, Laith
- **Relic** (Relics): Axi Relic, Lith Relic, Meso Relic, Neo Relic, Requiem Eterna Relic, Requiem Relic, Void Relic
- **Plant** (Resources): Cerulean Fungus Extract, Ghost Brush Extract, Plantitem, Skateweed Extract
- **Resource** (Resources): Anarch Inductor, Bioplasma, Entratifragmentbase, Entratilabdogtag, Frostcap, Genericdojocolorpigment, Hexsyndicatedogtag, Lich Token, Orokin Monitor, Sister Of Parvos Token, Tasoma Spore, Taufornaxdogtagbase, Technocyte Coda Token, Tertium, Zarimandogtag
- **Skin** (Skins): World Seeder Ephemera

### Named by a source, not in the catalog

- **Resources, the wiki**: Archwing Launcher Segment, Aura Forma, Chroma Mark, Chroma Signal, DNA Stabilizer, Encrypted Journal Fragment, Focus Lens, Forma Bundle, Generic Dojo Color Pigment, Health Restore, Nakak Pearl, Pigment, Power Cell, Scorched Beacon, Sisters of Parvos Token, Tethra Cipher, Tethra Shield Cipher
- **Vendors, the wiki**: Ancient Healer Specter, Ballroom Simulacrum, Conclave Loadout Slot, Descendia Arcane Collection, Entomologist Honoria, Exceptional Sentient Core Conversion, Exilus Adapter Blueprint, Helminth Invigoration Blueprint, Invigoration Segment Blueprint, Kaith Tamer Of Duviri Honoria, Mote Amp, On That Far Shore Honoria, Peely Pak, Relic Pack, Relic Pack (3x Random Void Relics), Repelling Bastille, Resonating Quake, Riven Riven Mod, Sonic Fracture, Veiled Riven Mod, Voidrig Necramech Blueprint
- **DE's drop tables**: Encrypted Journal Fragment
