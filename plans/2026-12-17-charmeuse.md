---
base: c4391f9
revisits: plans/2026-12-17-moquette.md
---

# The margin speaks: each entry's lines in the code, its reason beside them

Moquette's overlay lists the entries standing on a file beside it, "not yet set beside
their own lines", and said that needed phoropter. It doesn't: bengaline's tour already
reads an entry's code from its plan page, and the same read gives each entry's lines in
this file at each of its commits. Jeff, on what the list could lend the code "and not just
a link that takes you out of it": "I think this is the demo right here."

## Decision: Each entry's lines are banded in the code, by kind, with a mark in the gutter
- where: `src/app/zoom.tsx`
- quote: `<p className="text-[11px] text-stone-500">Listed in the order they landed; not yet set beside their own lines.</p>`

**Because (Jeff, then Claude):** the code becomes what the entries are about. Every entry
on the file is read from its plan page (one fetch per plan, cached); its anchor at this
file gives its lines at each commit it has a view at. A gutter beside the line numbers
carries a mark per entry covering the line, colored by kind: Decision, Decline, Guess,
Chose, Changed. Two marks on a line are two entries on the same code: the tension, seen.
Lines no entry covers carry nothing, and aren't dimmed (phoropter: "unexplained isn't
lesser").

## Decision: The bands follow the stop
**Because (Claude, not asked):** an entry's lines are known at the commits phoropter
viewed it at: its base, its as-built head, and now. Every entry's "now" is the same
commit, so at "now" every entry is banded. At an older stop, only the entries viewed at
that commit are, and the others' cards say "lines known at now". An entry whose quote is
gone at this commit says so on its card, and has no band.

## Decision: A card opens to its reason, and card and band find each other
**Because (Jeff, then Claude):** "not just a link that takes you out of it". A card shows
its kind, plan, title and its lines here, and opens to its "Because", the reason read from
the plan page, drawn as prose. Hovering a card lights its lines; choosing it scrolls the
code to them; choosing a mark in the gutter brings its card forward. The link out stays,
small, and "take" stays.

## Guess: With the margin speaking, a file's code explains itself without leaving the overlay
**Disproved if:** in the overlay, Jeff still follows cards out to their plans to understand
the lines they cover.
