---
base: e80c5ad
revisits: plans/2026-12-18-moire.md
---

# Two columns, half the width each: panel 1, and what it opens

Without a draft, from a scratch build (`scratch/next`, on :4281) that Jeff tried, after
lockram. Jeff, after dinner: "with the modes now... well, I can't see a way we'd ever have
more than two panes open... does that sound right?" It did: panel 1 opens into panel 2 by
replacing the list, and panel 2 raises what it opens (organza). Then: "I think we can assume
each panel would be 1/2 svw or whatever. I was thinking earlier of a case where you *might*
have a stack of things in column 2 - but only because I think it would look cool ... that
could be how we use the `p=address` thing in the future." And, trying it: "'enter on a line
opens here' - nice touch."

**Stands on:** matelasse's panels opening to the right, organza's "Panels stop at the lens's
item. The spines and the infinite unfolding ... go with them", which the code never carried
out, and moire's sticky panels with a 40px spine. Marocain's `h`/`l` and `backspace`.
**Moves:** the keyboard view's "`h`/`l` between panels" stays true, now between two.

## Decision: The session is two columns, each half the width; the second waits, empty, until something opens
- where: `src/renderers/session.tsx`
- quote: `const panelWidth = 640;`
- where: `plans/2026-12-18-organza.md › A link followed out of the lens's item is weighed, with a trail in the sheet`

**Because (Jeff, then Claude):** "I can't see a way we'd ever have more than two panes open",
and "1/2 svw or whatever". The second column is a dashed floor saying "enter on a line opens
it here" while nothing is open, so panel 1 never changes width.

## Decision: The spines, the sliding and the row's scrolling go
- where: `src/renderers/session.tsx`
- quote: `const collapsed = (i: number) => i < stack.length && scrolled >= (i + 1) * (panelWidth - spine) - 1;`
- where: `plans/2026-12-18-moire.md › Panels are white cards on a darker floor, with a gap, Niri's way`

**Because (Claude):** machinery for a third panel that can't open. Organza said they'd go.

## Decision: `?p=` stays a list, and the second column shows its last
- where: `src/renderers/session.tsx`
- quote: `setStack([...stack.slice(0, i), path]);`

**Because (Jeff):** "that could be how we use the `p=address` thing in the future": a stack in
the second column, if one ever wants to be. An old address with more than one still opens.

## Decline: Narrow windows, one column with the other collapsed, in this plan
**Because (Jeff):** "maybe someday we'll have to think about it more from the responsive pov -
at what point width wise would we move to one pane, the other collapsed, or whatever - but
not now."

## Guess: Two fixed columns read steadier than panels that slide
**Disproved if:** Jeff wants panel 1 wider than half while reading a long lens, or misses
seeing more than one thing to the right.
