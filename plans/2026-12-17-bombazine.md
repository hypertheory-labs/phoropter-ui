---
base: 3e91c90
revisits: plans/2026-12-13-flannel.md
---

# A view's page leads with the view

The app draws a snapshot's page with the generic renderer and a copy button (flannel):
every property, in boxes, with each entry's `reaches` as a flat list. It's all there, and
it reads like a form. Now that this repository holds views, and the home lists them, a
view's own page should say what a view is: a claim, signed, about one facet, resting on
decisions that live in code today. Jeff (2026-12-17): "the trick will be building on what
we've done with lenses, but making these distinct enough that their meaning is brought
forward." A lens is a whiteboard the pair writes on. A view is held: changed only by a
retake, read before a change. And held loosely: "my understanding of what we are doing is
way higher than my confidence it is a good direction. Just gotta see it. Don't get too
overly attached to anything" (Jeff). The generic renderer stays one menu away.

## Decision: The view sentence is the page's headline, signed, and an unread view says so
- where: `` plans/2026-12-13-flannel.md › A snapshot is copied with the commit it was taken at ``
- where: `src/renderers/copy.tsx`
- quote: `register("page:snapshot", { id: "snapshot", label: "every property, with copy", component: SnapshotPage });`

**Because (Jeff, then Claude):** the claim is what a reader comes for, so it leads, large,
with its source under it. A source that says "not yet read by Jeff" (or anyone) shows as
a chip, since it's the one thing to know before leaning on the view. Then the facts in a
line: taken at which commit, how many pieces of evidence, how much is code, and how much
code no plan explains.

## Decision: What was added since the view leads too, as the retake's agenda
**Because (Claude, not asked, from the guide):** "After plans land under a view, read its
page against the view." The `since` links are the entries that landed since and touch it.
They show near the top, counted, each linked, so a stale view looks stale.

## Decision: The evidence is a tree, in the author's order
**Because (Jeff, from tricotine, via phoropter):** "draw a view as a tree, from the topic
through its decisions to its files, from one page." Each piece of evidence shows its kind
and title (an entry, a plan, another view with its sentence, or code), then its note,
then what it `reaches`, nested: each file with where it is now. A file whose lines moved
or went ("its lines were removed, in 6ccfaa9") is marked loud, because that's drift. Code
evidence shows its snippet now, and the entries that explain it, or "no plan explains this
code yet". The order is the author's, as a lens's is, because the order is part of the
argument.

## Decision: An Against reads as pushing back
**Because (Claude, not asked, from the guide):** a note that starts `Against:` "says how that
piece pushes back on the view". It's set apart in its own color, beside the evidence it
weakens, and the facts line counts them. A view with none should mean someone looked.

## Decision: The intro's parts show their labels, as a lens's prose does
**Because (Claude, not asked, from tattersall):** "How sure we are:", "Evidence wanted:",
"What it's for:" become chips, with the same rule. "Read this when" has no colon in the
views written so far, so it leads its paragraph as text, and that's fine.

## Decision: Nothing on a view's page writes
- where: `snapshots/writes-and-trust.md`
- quote: `the app writes only into `drafts/`, notes, lenses and the focus link, and never a draft,`

**Because (Claude, not asked):** a view lives in `snapshots/`, committed. Under the view of
what the app writes, it can't be written from the page, and that's right: a view changes
by a retake, which is a commit and a source. Its page keeps `j`/`k`, "copy for Claude"
and "+ lens" on its entries, so a view can feed a lens, and the answer to a view is a lens
or a conversation.

## Decision: Under `reaches`, paths and lines for now, not code
**Because (Jeff, then Claude):** snippets come with lenses as code tours, the next plan, so
both use one way of showing code at HEAD. Jeff: "might be the beginning of that modal,
'here's the snippet' (computer! enhance! button haha) you get the file... not sure yet."

## Guess: From a view's page, the decision nearest a problem is found without opening the plans
**Disproved if:** reading a view, Jeff (or an agent) opens the plans behind it most times
to understand what it says.
