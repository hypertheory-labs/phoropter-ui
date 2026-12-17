---
head: 761f972
---

# The margin speaks: as built

Built as planned, and tried in headless Chromium on the busiest file here: from tattersall's
"Every paragraph of a lens's intro and closing is a stop", enhance opened
`src/renderers/lenses.tsx` at now. Sixteen entries stand on it, from seven plans; twelve
were banded at their lines, 83 gutter marks in all, tattersall's pinned at 170–216 with its
reason open. Choosing shalloon's "The reply box warns…" scrolled the code to 258–270 and
kept it lit. Shalloon's "Undo is for the last drop only" said "gone: removed in 535253c",
cheesecloth's commit: the drift the lenses view couldn't show this afternoon, on its card,
with the commit that did it.

## Changed: Enhance only where there's code
- where: `src/renderers/phoropter.tsx`
- quote: `const atCode = !anchorEl || !!anchorEl.querySelector('[itemprop~="place"]');`

**Because (Claude, not asked):** the first try opened the overlay on a plan's markdown:
tattersall's first anchor is at shalloon's entry, and its view had "enhance" too. An anchor
at code links its file's page; one at an entry or a plan doesn't. Moquette's enhance
followed every code view, so this changes it.

## Chose: A removed trace says "gone", and an unresolved new anchor says "new"
- where: `src/app/zoom.tsx`
- quote: `else if (trace && text(trace, "how") === "removed") here = { gone: `

**Because (Claude, not asked):** a trace of removed lines gives the gap they were in, so its
end comes before its start; read as lines it said "lines 476–475". And a `where (new)`
anchor has no views, which read as "no lines at this commit" where phoropter's own word
is "new".

## Chose: Hover previews, choosing sticks
**Because (Claude, not asked):** choosing a card scrolls the code, and the card that lands
under the pointer then took the light. Now a chosen entry stays lit until another is
chosen; hovering lights another only while it's hovered.

## Chose: Prose in the overlay has dark inline code
- where: `src/index.css`
- quote: `[data-zoom] .rich code { background: rgb(68 64 60); color: rgb(231 229 228); }`

**Because (Claude, not asked):** a reason's `j`/`k` and `space n` showed as pale boxes on the
dark overlay.

## Answered: With the margin speaking, a file's code explains itself without leaving the overlay
**Answer (Claude):** not tested by Jeff. Built minutes before this as-built.
