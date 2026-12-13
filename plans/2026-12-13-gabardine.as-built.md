---
head: 36203b9
---

# A lens can start as a question: as built

Built as planned. Jeff started one lens with it the same evening, "ui tweaks", a magnet
for tweaks he doesn't want acted on yet, in two sentences of what it's for. The agent
added its noticings by writing the file, not through the app. The guess waits on real
use, so it's answered "not tested", for the next plan in phoropter-ui to restate after
some use.

## Chose: "+ new lens" sits above the lenses list, and a list page draws the rest as it is
- where: `src/renderers/lenses.tsx`
- quote: `register("page:list", { id: "list", label: "list", component: ListPage });`

**Because (Claude, not asked):** the lenses page is a list page, and the button needs a
place on it. A renderer for every list page adds the button when the list is lenses
(it has `firstCommit`) and draws the rest with the generic renderer, so the other lists
don't change.

## Chose: A new lens becomes the last one used, and its page opens
- where: `server/lensesApi.ts`
- quote: `return reply({ file, slug });`

**Because (Claude, not asked):** a lens made to be filled is the one "+ lens" should offer
next, and its page is where the next step happens.

## Answered: A sentence or two of what it's for is enough for the agent to fill a lens
**Answer (Claude):** not tested. One lens made this way, "ui tweaks", and it was enough for
the agent to know what belonged in it without asking: noticings, nothing to act on yet.
But Jeff didn't ask for it to be filled, and one lens isn't use.
