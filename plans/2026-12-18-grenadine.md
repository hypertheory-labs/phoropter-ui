---
base: 0c4741e
revisits: plans/2026-12-18-tussah.md
---

# Panel 1's faces: the session, the views to tend, the questions to sort

The work here is four things (Jeff, then Claude): working on a lens, answering a draft,
sorting open questions, tending views. Marocain and tussah gave the first two a home in
panel 1; the other two have only the library. Jeff: "I don't have that list of
snapshots/views sitting in front of me any longer ... I want to see what views are behind
now, because of what we did", and "I don't *think* just putting an indicator in the
explorer is enough". While the session work landed, every view fell behind (seeing-code by
eight entries), the neglect signal with nothing on the screen to show it.

This plan gives panel 1 three faces, each an outline that opens to the right as the
session's does. The focus lens "Panel 1's faces" holds what it rests on.

## Decision: Panel 1 has three faces: the session, the views, the questions
- where: `src/renderers/session.tsx`
- quote: `function Session({ item }: RendererProps) {`

**Because (Jeff, then Claude):** the session face is what panel 1 is now: the focus lens, or
the draft when one is up, or with no focus the question "What do you want to work on?".
The views and the questions are faces of their own, with no focus needed: tending a view
or sorting a question isn't a session, and may be how one starts. The face is in the
address, so a reload, the trail and a copied link keep it; the panels to its right close
when the face changes, as they do when the focus does.

## Decision: Faces switch through the leader and three words in the top bar
- where: `src/app/keys.tsx`
- quote: `label: "the session",`

**Because (Claude, from Jeff's "Let's go with your/niri's keys"):** `space s`, `space v`,
`space q`, which which-key lists, and "session · views · questions" in the top bar, the
current one marked. Not shift+j/k: shift is the look now (tussah).

## Decision: The views face lists every view, last taken first, with how far behind it is
**Because (Jeff):** "I want to see what views are behind now, because of what we did". Each
line is the view's title, then how many entries were added since its take and the plans
they're in ("8 since: marocain, tussah"), from the view's own page. Last taken first, so
the stale sink (Noguchi); a view far behind still says so wherever it sits. A line opens
the view as panel 2, where its "since" list and its evidence are, which is where a retake
starts. No totals across views, no percentages: a number is a fact about one view, said
where that view is (Jeff, 2026-12-17).

## Decision: The questions face lists the open guesses, by plan, and one can start a session
- where: `src/renderers/lenses.tsx`
- quote: `/** "New lens": a name, and where it's heading, which becomes its intro (matelasse). Then its page. */`

**Because (Jeff):** "with open questions that might be a seed of how I come up with a lens so
it's weird to create a lens for that first." Each open guess is a line under its plan,
newest plan first. A line opens the guess as panel 2, its reason and what would disprove
it, with "start a session from this": a lens holding the guess, its direction to be
written in the box, made the focus, and the face back to the session.

A draft's open prompts aren't listed: they're answered in the draft, on the session face;
this face is for what landed plans left open (Claude, unanswered, so its fallback).

## Decision: Answering leaves the page where it is
- where: `src/app/PageView.tsx`
- quote: `else window.scrollTo(0, 0);`

**Because (Jeff, then Claude):** "it's the 'skip' button that destroys my scroll position",
on the handwritten list tussah declined. A page scrolled to its top whenever it was read
again, and every answer reads it again; it scrolls only when you arrive at a page now.

## Decline: "No longer the focus, but I don't know what is", in this plan
**Because (Jeff):** "let's wait on that". It's in the lens "How a lens ends", for the draft
after this one.

## Guess: With the views on a face, retakes happen before a view is far behind
**Disproved if:** views keep falling behind by more than a plan or two while the face is there.

## Guess: Some sessions start from the questions face
**Disproved if:** no session is ever started from an open guess.
