---
base: dcec786
revisits: plans/2026-12-17-bombazine.md
---

# A lens is a code tour: each entry shows its code as it is now

A lens's items are entries, in the order someone chose. Most entries anchor code, and
phoropter serves that code on the entry's own page: three views of it (base, as-built
head, generated at HEAD), with a trace when its lines moved. So a lens is already a code
tour that doesn't show its code. Jeff (2026-12-17), on "then `j`/`k` walks the code in the
order someone chose": "made the hair on my neck stand up". Bombazine left code under a
view's `reaches` for this plan, "so both use one way of showing code at HEAD".

This stays home, on the side of the line the pair drew: it shows what phoropter's pages
already say about an entry's code, no file and no git. The file's text around it is the
overlay, later.

## Decision: Under each lens item that's an entry, its code as it is now
- where: `` plans/2026-12-17-bombazine.md › Under `reaches`, paths and lines for now, not code ``
- where: `src/renderers/lenses.tsx`
- quote: `register("lensItem", { id: "row", label: "row", component: LensItem });`

**Because (Jeff, then Claude):** "They should point at HEAD maybe?" Each item's entry is
read from its plan's page (one fetch per plan the lens names, cached), and each of the
entry's anchors at code shows its generated view: the file, the lines at HEAD, the code
with the quoted lines marked, or the trace when they moved or went, as the entry's own
page draws it. An anchor at another entry or a whole plan shows nothing here, and neither
does a whole-plan item.

## Decision: One way of showing code at HEAD, for a lens and for a view
- where (new): `src/renderers/tour.tsx`

**Because (Claude, not asked, from bombazine):** the piece that finds an entry's code and
draws it at HEAD is its own, used under a lens's items now and under a view's `reaches`
when that's wanted, and by the overlay later.

## Decision: `j`/`k` walk the tour as they walk the lens
**Because (Claude, not asked, from shantung and tattersall):** an item with its code is one
stop, so `j` moves to the next item and its code together, and the code scrolls in with
it. The intro's and closing's paragraphs stay stops around them.

## Decision: Code shows always, with a "hide code" switch to read the lens as a list
**Because (Jeff, then Claude):** "go with your fallback, but this is something to watch, for
sure. Things are getting a little busy." A lens with no code looks as it does now.

## Guess: Walking a lens with its code answers "where is this?" without leaving the lens
**Disproved if:** on a lens with code, Jeff still follows items out to their plans or files
to see the code.
