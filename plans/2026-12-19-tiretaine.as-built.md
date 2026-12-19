---
head: 3c6aec9
---

# Two columns, half the width each: panel 1, and what it opens: as built

Built as planned, because the plan was written from the build: the scratch on `scratch/next`,
which Jeff tried on :4281 ("I think it looks great"), then brought onto main, its comment
naming the plan. In headless Chromium on :4280, in views to tend: the second column waited,
dashed, saying "enter on a line opens it here"; `j` and `enter` opened the keyboard view
there with the cursor in it; `h` and `l` moved between the two; `backspace` closed it back
to the floor; an address with two entries in `?p=` showed the last. The tests pass and the
check is clean. The guide and CLAUDE.md say two columns.

**Ground:** organza had already said the spines and the infinite unfolding would go; the
code kept them, with nothing to unfold, for a day. Moire's sticky offsets and its 40px spine
were the last of matelasse's "as many fit as can". No view claimed a number of panels.

## Chose: A column with nothing open is a dashed floor with one line
- where: `src/renderers/session.tsx`
- quote: `enter on a line opens it here`

**Because (Claude, not asked):** so panel 1's width never jumps when something opens. Jeff:
"nice touch."

## Chose: Closing the second panel empties the list
- where: `src/renderers/session.tsx`
- quote: `onClose={() => setStack([])}`

**Because (Claude, not asked):** what's shown is the list's last; closing it leaves nothing
behind it to come back to, so an old address's earlier entries go too.

## Guess: Two fixed columns read steadier than panels that slide
**Answer:** not tested: a few minutes of Jeff's use on :4281. "I think it looks great."
