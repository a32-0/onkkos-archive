# Lessons

What a change taught that the code and the specs can't say: a trap, a source
that behaves oddly, a check that proved less than it seemed. A rule that holds
for good goes in its spec, its test or [`business-rules.md`](business-rules.md)
instead; this page keeps why.

## How to write one

- Append only. Never edit or remove an entry; replace it with a new one.
- Each entry has the next number, `L-001` first, the date it was written and
  the part of the app it touches.
- **Seen** is what was observed, with what shows it: a test, a command, a
  commit. **Cause** is what explains it, marked _proven_ or _suspected_.
- **Do** is what to do next time.
- **Replaced by** names the entry that supersedes it, or `—`.
- No real account, no player data, no local path, nothing of the private
  repository.

```markdown
## L-nnn · YYYY-MM-DD · the part it touches

**Seen:** …
**Cause (suspected):** …
**Do:** …
**Replaced by:** —
```

## Entries

## L-001 · 2026-12-23 · Mastery Rank

**Seen:** the way to the next rank asked for more mastery than the game. Amps,
Venari, Laika and two Kitgun chambers counted nothing, the Plexus was missing,
and MOAs, Hounds and K-Drives counted half.
**Cause (proven):** `@wfcd/items` marks the first as not masterable, does not
list the Plexus, and files the last as pistols. `masteryWeights()` corrects
them (BR-76).
**Do:** when a sum rests on the package's flags, compare its whole total with
the wiki's (Mastery Rank, "Total Mastery"), category by category, after each
update. One flag looks right on its own; the total shows what is missing.
**Replaced by:** —

## L-002 · 2026-12-23 · Mastery Rank

**Seen:** every test passed while a player's sum was 21,000 points short.
**Cause (proven):** the tests checked the formula and the order of the ways,
never a total the game itself shows. The rule even said the sum "may run
short", and nobody had measured by how much.
**Do:** ask for one exact figure from the game's screen and explain the whole
difference, to the last point. It names what is missing better than reading the
code. When a rule admits an error, measure it before accepting it.
**Replaced by:** —

## L-003 · 2026-12-25 · Mastery Rank

**Seen:** the app told players to wait 24 hours after failing a Mastery Rank
test. The game stopped asking for that in Update 38.0.
**Cause (proven):** the figure was typed into the sentence, so no refresh could
correct it and no test could doubt it. It was found only because the sentence
was being moved to read its figures from the wiki.
**Do:** let copy take its figures from `wiki-rules.json`. When a sentence states
a rule of the game with no figure, check it against the wiki's page and its
patch history before writing it.
**Replaced by:** —
