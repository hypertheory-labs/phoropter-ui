---
head: 7abb811
---

# A lens is a code tour: as built

Built as planned, and walked in headless Chromium on a throwaway lens of five items:
velveteen's dark code view, corduroy's focus, cheesecloth's notes, tattersall's labels,
and chiffon whole. The three anchored at code showed it: corduroy's found, with its line
marked in context; velveteen's and cheesecloth's moved, each shown where phoropter traced
it. Tattersall's (anchored at another entry) and chiffon's (a whole plan) showed none.
`j` stepped item by item, the code with it, and "hide code" turned the lens back into a
list.

## Changed: A trace is drawn as code, everywhere
- where: `src/renderers/phoropter.tsx`
- quote: `register("trace", { id: "code", label: "where it went, as code", component: Trace });`

**Because (Claude, not asked):** the first walk showed two of three entries with moved code,
and their traces drawn by the generic renderer: from, how, startLine, a table. A trace has
its own lines, so it's drawn as phoropter's sentence ("Since ec15ea2, its lines were
replaced by … line 204") over those lines, the one most like the quote marked. Every
entry page with a trace draws it that way now, not only a tour.

## Chose: An anchor is at code when it links a file's page
- where: `src/renderers/tour.tsx`
- quote: `.filter((a) => all(a, "place").length > 0)`

**Because (Claude, not asked):** an anchor at another entry or a whole plan has a target, not
a place; one at a file or a symbol has a place. That's the profile's own line, so the tour
doesn't guess from a path.

## Answered: Walking a lens with its code answers "where is this?" without leaving the lens
**Answer (Claude):** not tested. Built minutes before this as-built. On the first walk the
tour also showed corduroy's weak anchor plainly: the marked line is about reading a lens,
and nothing about the focus is in view.
