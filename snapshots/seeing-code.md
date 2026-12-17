---
at: 8b389e3
---

# Seeing where code stands

**View (Claude, from the plans, the lens "where does code fit" and the conversation that shaped them, not yet read by Jeff):**
code is reached through the decisions that stand on it, not through a file tree. An entry,
a lens or a view leads to its code as it is now; from there, to the file, its timeline and
everything else standing on it, each with its reason beside its lines. What phoropter says
is shared ground, read by both of the pair; the file itself is the app's own reading of
git, an overlay you visit, where nothing is written and what comes back is plain
references.

Read this when a change touches how code is shown or reached: a file tree, an editor link,
hover notes, a diff, play, a new way from a decision to its lines. Or when someone says
"I'm no longer in Kansas": the line between home and exploring is the code itself, and
this view says which side a thing is on. Jeff, on why not an LSP: "we're already trained
to ignore hover annotations". And why it matters: without it visible to the person, "we
are making the agent be the cop, the heavy".

How sure we are: the shape, fairly; the details, barely. Five plans built it in one
afternoon, each tried in a headless browser on this repository's own files, and Jeff
clicked through it ("this is incredible"). What it doesn't settle: it has been used on
one young repository, by one person, for an hour; it shows code only as well as the
anchors pin it (see Against); and another project's site gets only a link to its forge.

Evidence wanted: a defect found by starting from a view or a lens and pressing enhance. Or
the opposite: Jeff reaching for his editor, a file tree or `git log` to understand code
this view says the app should have shown him.

What it's for: how this app thinks about code, so the next thing built on it (play,
diffs, a selection lighting the entries it touches) starts from it. It may graduate into a
guide; it gets retaken if phoropter takes on a file's text or its timeline.

- `plans/2026-12-17-lampas.md › It stays home: no code, no git`
    The line, drawn: "the line between home and exploring is the code itself".
- `plans/2026-12-17-lampas.md › A link to a file's page carries the entry it was followed from`
    Where you came in by travels with you.
- `plans/2026-12-17-bengaline.md › Under each lens item that's an entry, its code as it is now`
    A lens is a code tour; `j`/`k` walk it in the order someone chose.
- `plans/2026-12-17-bengaline.as-built.md › A trace is drawn as code, everywhere`
    Drift shows as code, with phoropter's sentence saying where the lines went.
- `plans/2026-12-17-moquette.md › "Enhance" on any code view opens an overlay, over the page you're on`
    The crossing, visible: an overlay, framed as elsewhere, "the app's reading of git,
    nobody's claim".
- `plans/2026-12-17-charmeuse.as-built.md › Enhance only where there's code`
- `plans/2026-12-17-moquette.md › The app's server reads the file from git, for the local site only`
    Against: another project's site has no checkout here, so its "enhance" is a link to its
    forge at that commit, with no margin and no timeline.
- `server/code.ts`
    quote: `export function safePath(path: string): boolean {`
    What keeps reading safe: a path inside the repository, a hex commit, the app's own page.
- `plans/2026-12-17-moquette.md › A cart, and what leaves the overlay is plain references`
    Exploring isn't writing: "I don't want some half-baked thing ending up in drafts".
- `plans/2026-12-17-moquette.md › Taken entries become a lens's items, taken lines labeled prose after them`
    Against: a lens line can't name code, so lines brought back are prose, unresolved and
    unchecked. Jeff skipped the question: "I don't even know how to think about this one yet".
- `plans/2026-12-17-charmeuse.md › Each entry's lines are banded in the code, by kind, with a mark in the gutter`
    The margin speaks: the decisions on these lines, and where two overlap, the tension.
- `plans/2026-12-17-charmeuse.md › A card opens to its reason, and card and band find each other`
- `plans/2026-12-17-bourette.md › The stops are every commit phoropter viewed this file's entries at, in time order`
    The file's timeline, composed from the plans: when each decision's work began and
    landed.
- `plans/2026-12-13-corduroy.md › With no draft, the lenses lead, and one can be the focus`
    Against: its anchor quotes a line about reading a lens, not its focus code. Three of
    Claude's anchors were like this; the margin bands what the quote pins, so a weak anchor
    bands the wrong lines and a decision's removed code can still look present. The rule
    since: an anchor quotes what the decision adds.
