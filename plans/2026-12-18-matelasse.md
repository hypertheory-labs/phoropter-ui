---
base: 5b16685
revisits: plans/2026-12-13-corduroy.md
---

# The home is the session: the focus lens, the library beside it, and panels to dig in

Corduroy drew the local home as the work: the draft, then the lenses, then the
reference, stacked. Jeff, after a day of it: "It's lists of disjointed stuff. Maybe it
should be a draft or the lens I am currently working in. That's it." Then, after sleeping
on it: phoropter is the record, read-only, beside the code; this app is the workshop
where the record gets made, and owns what only the workshop needs. That's the view
`snapshots/what-the-app-is-for.md` took this morning, and two views were retaken under
it. This plan builds it: the app reads its lenses itself, the home is the session, and
everything else is the library or a panel you dig into.

The line, as Jeff put it: the agent "hits the phoropter endpoint for research, etc. but
works from the file system for drafts, notes, etc." and the app should make that line
as explicit on his side of the screen as it is on the agent's. Phoropter's pages for
the record; `drafts/` for the work.

## Decision: The app reads lenses from `drafts/lenses/` itself, never from phoropter's lens pages
- where: `src/renderers/work.tsx`
- quote: `pageQuery(ctx.site, "lenses/")`
- where: `src/renderers/lenses.tsx`
- quote: `register("page:lens", { id: "lens", label: "lens", component: LensPage });`

**Because (Jeff):** "just pretend like phoropter doesn't do anything with lenses, and then
we can just drop the whole thing on that end." The server lists `drafts/lenses/` and reads
a lens's file whole, through the exact-path guard the writes already use; the client
parses it with what `server/lenses.ts` already knows (items, notes under them, prose
paragraphs). The lens page and the lens rows stop reading phoropter's `lenses/` and
`lenses/<name>/`. The URL a lens is at stays the same, so links and the focus still work.

## Decision: A lens's references are resolved by following phoropter's links, never by building an address
**Because (Claude, not asked):** an item is a reference (`plans/<file>.md › Title`, a view,
code). The app reads the record as a client, as cambric said, so it finds a plan the way a
reader would: from the plans list to the plan's page, then the entry by its title; a view
from the views list; code by its path, read through `/api/code` at now, with the quote
found in it when there is one. What doesn't resolve is shown as written, marked, never
hidden. Phoropter's `check` still checks a lens while it does; the app no longer needs it
to. Walking the lists, with TanStack Query caching each page; a cache in the server only
if a lens of fifteen items is slow to draw (Claude, unanswered, so its fallback).

## Decision: Phoropter is told the app owns lenses, and can drop them
**Because (Jeff, then Claude):** one issue, written when this plan's work lands: the UI reads
and writes `drafts/lenses/` itself, so lenses, their pages, the focus link and #16
(skipping notes files) are phoropter's to drop. Jeff wants it dropped once this session
ends: "if that data is there in the substrate, the gravity towards it will be a bit too
strong." The order matters one way only: the app stops reading phoropter's lens pages
first, here, so phoropter dropping them breaks nothing after this lands.

## Decision: The home is the session, and nothing else
- where: `src/renderers/work.tsx`
- quote: `Reference: what lenses are made from`

**Because (Jeff):** "emptying the start page" and "you don't get a panel-1 until you pick a
lens (and perhaps create it)". With no focus, the home asks one thing, "What do you want
to work on?": a sentence, which becomes a new lens with that sentence as its direction,
made the focus. Or pick a lens from the library. With a focus, the home is panel 1. The
lists that were the home (lenses, views, the reference) move into the library.

## Decision: Panel 1 is the focus lens, always
**Because (Jeff):** "Maybe panel 1 is the focus lens, always." Its direction, then its
items and prose, drawn and answered as a lens's page is now (notes beside it, drop, the
code tour). With a draft up, the draft leads panel 1, as corduroy had it, with the focus
under it, since the draft answers the session (damask: the focus holds while a draft is
up). Under the lens, the views that meet it: any view whose evidence shares an entry or a
file with the lens's items, one step, saying which, with its sentence and how many plans
landed since its take.

This plan, not a later one. Jeff: "this feels like something we should take a big swing
on - until we have some confidence we are going the right way, or know we need to
backtrack." It's what makes a session say which views it works within, without anyone
listing them, and a lens with none meeting it is worth seeing.

## Decision: Panel 0 is the library, an overlay, the explorer grown
- where: `src/app/Explorer.tsx`
- quote: `"/": () => {`

**Because (Jeff, then Claude):** "'exploring' panel-0 is an overlay thing ('let me get my
thoughts together here.. quick survey')", and "once you have a panel-1, panel-0 lets you
bring things into the context defined by that lens." The explorer already is the survey,
and the cart already brings things in, so panel 0 is those two in one: everything (lenses,
views, plans, open guesses, guides, `#` files), lenses and views first, each ordered by
when it was last touched, the stale sinking (Noguchi). With no session you can still just
look: opening a thing shows it as a panel. With a session, every row has "bring in", which
appends it to the focus lens as "+ lens" does.

## Decision: Digging in opens panels to the right, and the trail is kept in the address
**Because (Jeff, then Claude):** "moving right (panel-2) is the 'digging in' part." A link
followed in a panel opens its page as a new panel to its right, closing any beyond it, as
in Andy Matuschak's notes. Panels too many to fit fold to a spine with their title. The
stack is in the address, so a reload or a copied link gives the same screen, and the
hand-off copies the trail: "Looking at X, via Y, via Z, for the session <lens>". Enhance
still opens over everything. Pages opened on their own, from an address, are drawn as
today; panels are how the home digs in, local site only.

As many fit as can at a readable width, about 40rem each; the rest are spines. Jeff:
"it is really awkward if the panels just keep unfolding sort of infinitely to the right.
We may end up putting a limit on it - most extreme would be 'only three'... but let's
keep it readable for now, and then we can look at UX of it later."

## Decision: "New lens" asks where you're heading, not what it's for
- where: `src/renderers/lenses.tsx`
- quote: `/** "New lens": a name, and what it's for, which becomes its intro. Then its page. */`

**Because (Claude, from the retaken view of lenses):** a session lens's first sentence is a
direction ("here's where I'd like to head today", corduroy), and gabardine's box asks what
it's for. One word changes in the box, and the home's question is the same box.

## Decision: This moves three views, and their retakes say so
- where: `snapshots/what-the-app-is-for.md`
- quote: `heading. The shape, barely: none of it is built in this form. The home is still lists,`
- where: `snapshots/lenses.md`
- quote: `Against: drawn from phoropter's lens page, so phoropter still decides what a lens's`
- where: `snapshots/writes-and-trust.md`
- quote: `` Evidence wanted: the panels plan, which reads lenses from `drafts/` itself. ``

**Because (Claude):** each names this plan's work as an Against or as evidence wanted. The
retakes after it land answer them: writes-and-trust whether the new reads stayed exact
paths.

## Decline: Other lenses in panel 1, the deck and the held-shift look, in this plan
**Because (Jeff):** Shift+J/K sliding panel 1 through the lenses, and holding shift to look
and snapping back on release (a quasimode, in Raskin's word), are the next step once
there's a panel 1 to slide. Until then, panel 0 lists the lenses and "make this the focus"
is there.

## Decline: Ending a session from the app
**Because (Jeff, 2026-12-17):** "Absence is *really* doing something behind your back." A
session ends with its lens deleted, and that's asked in conversation, as now.

## Decline: The compost, in this plan
**Because (Jeff):** "let's think about that and watch that." The drawer lenses stay as they
are, in the library, until we see where that stuff wants to live.

## Guess: With the session on the screen, the pair opens the app on the same thing
**Disproved if:** Jeff's first move most days is panel 0, not panel 1.

## Guess: Walking phoropter's links resolves a lens as well as phoropter's lens page did
**Disproved if:** an item phoropter resolved, the app can't, or it draws noticeably slower.
