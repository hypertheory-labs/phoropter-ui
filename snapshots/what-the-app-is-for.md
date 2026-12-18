---
at: 0fee5ca
---

# The workshop where the record gets made

**View (Jeff and Claude, from the lens "what is the app for", Jeff's morning after sleeping on it, and the plans; written by Claude, read by Jeff, retaken after gardening the two views it contradicted, and after matelasse built the session):**
phoropter is the record: read-only, kept beside the code, worth more as it grows.
Phoropter-ui is the workshop where that record gets made, and it owns what only the
workshop needs: lenses, and the notes the pair answer each other with. Work here is a
session. A lens says where the pair is heading and holds what should be close at hand;
everything else is the library, surveyed and brought in. A session ends in one of three
ways: a plan, when the code is changing; a view taken, retaken, split or merged, when the
pair's understanding is; or nothing, the lens let go. Whatever it ends in is grounded only
when something is manifest in the code or a guide.

Read this when deciding whether something belongs to the app or to phoropter, when the
home or the panels change, or when a lens changes shape. Or when a session ends and
nobody can say what it produced. Or when views seem to contradict each other ("I feel like
these three views have some things that contradict one another, can we think through
that?", Jeff): that conversation is a session too, and it ends in a retake, with no draft
and no plan.

How sure we are: the direction, fairly. It's Jeff's, the morning after sleeping on the
panels, and it agrees with where the lens's two "maybe the answer" paragraphs were
heading. The shape, barely: it was built in an afternoon (matelasse) and tried only in a
headless browser. The home is the session now, lenses are read from their files, and
views have been retaken (seeing-code twice, and three in one round of gardening), never
split or merged. Jeff, on view gardening without drafts or
plans: "just shared understanding (could be off... we'll see)". And on what views are
for (Jeff, after reading this one): they're "how we see the application we are
building", not rules or objectives; "they *should* evolve, they should be called into
question, and contradictions are usually good news - they show you where you've drifted
from the view, and that might mean the view needs to change just as much - and maybe
more - than the code". Its first test was the next hour: the two views below that
contradicted this one were retaken, in conversation, with no plan.

Evidence wanted: a run of sessions, each saying at its end which of the three ways it
ended. A session that wants a fourth moves this view. A first split or merge of views,
done in conversation, and whether anyone missed a plan for it. And where the compost goes:
the lenses here don't fit the session mold, but they hold something the pair needs, "a
sort of shared junk drawer, a compost. Maybe it's just one file" (Jeff, watching).

What it's for: matelasse rests on it, and what comes after it: the deck of lenses, the
held-shift look, and wherever the compost goes. Phoropter wonders whether a repository's default view is its
first plan folded with its revisits; here that's gauze, and this view may be what gauze's
next revisit says.

- `` plans/2026-12-13-cambric.md › The server writes notes and lenses, and only into `drafts/` ``
    The workshop writes only its own material, and never the record.
- `plans/2026-12-13-corduroy.md › Starting a draft from the app`
    The draft stays the agent's proposal, answering a lens. A session is where it starts.
- `plans/2026-12-13-corduroy.md › With no draft, the lenses lead, and one can be the focus`
    The session lens's first form: one focus, "like @latest".
    Against: the focus can be any lens, and the lenses here are mostly drawers, not
    sessions. Nothing yet says what a session lens is heading toward.
- `plans/2026-12-13-damask.md › The focus holds while a draft is up`
- `plans/2026-12-17-moquette.md › A cart, and what leaves the overlay is plain references`
    Bringing things in from the survey, already built in one place: the cart.
- `snapshots/seeing-code.md`
    Digging in: from the session's decisions to their code and back.
- `snapshots/lenses.md`
    It said a lens "may graduate into phoropter's guide … or be retaken if lenses turn
    out to be the UI's alone", against this view; retaken under it, as "a lens is a
    session, and the app's own".
- `snapshots/writes-and-trust.md`
    It didn't name the app reading the repository past phoropter's pages; retaken under
    this view, it names git and `drafts/lenses/`, and the guards test.
- `plans/2026-12-18-matelasse.md › The home is the session, and nothing else`
    The session on the screen: with no focus, one question, "What do you want to work on?"
- `` plans/2026-12-18-matelasse.md › The app reads lenses from `drafts/lenses/` itself, never from phoropter's lens pages ``
    The workshop owning its material, in code.
- `plans/2026-12-18-matelasse.md › Panel 0 is the library, an overlay, the explorer grown`
- `src/lens/resolve.ts`
    quote: `export function useResolution(site: string, refs: string[]): Map<string, Resolved> {`
    Research through the record: a lens's references found by walking phoropter's lists,
    never an address built from them.
