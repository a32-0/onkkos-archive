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

None yet.
