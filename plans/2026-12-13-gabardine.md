---
base: d271ca2
---

# A lens can start as a question, with no plan in it yet

Chiffon's lenses start from something on a plan's page: "+ lens" on an entry or a whole
plan. Jeff wants to start one from nothing, as a question for the pair to fill: "Hey,
Claude, I created a lens called 'a11y weak spots', can you add some evidence to this?"
What the lens is for, in a sentence or two, is the brief the agent works from, and what a
coworker reads first.

## Decision: "New lens" on the lenses page asks for a name and what it's for
- where: ``plans/2026-12-13-chiffon.md › "+ lens" on every entry and every whole plan, on the local site``
- where (new): `src/renderers/lenses.tsx`

**Because (Jeff, then Claude):** Jeff asked for a button on the lenses page. The name
makes the file, as "+ lens" makes it; what it's for becomes the lens's intro, prose
before the list, which phoropter already shows (the magnets lens is all prose). After
creating it, the app opens the new lens's page, and it becomes the lens "+ lens" offers
first.

## Decision: Creating refuses a lens that's already there
- where: `server/lensesApi.ts`
- quote: `const slug = lensSlug(body.lens.name);`

**Because (Claude, not asked):** "+ lens" with a new name that matches an existing lens's
file quietly adds to it, which is right for collecting. Creating one says what it's for,
and quietly writing that into someone else's lens isn't: it says the lens exists and
links to it.

## Decline: Lens lines that name code, in this plan
**Because (Jeff and Claude):** evidence for "a11y weak spots" will mostly be code, and a
lens line can only name a plan or an entry; a file shows as a problem. Snapshots already
have code evidence, resolved at the commit, so it's phoropter's format to decide, and
better asked once a real lens shows the need. It's watched as a magnet, a lens in
`drafts/lenses/`, until then; code references go in a lens's notes and prose meanwhile.

## Guess: A sentence or two of what it's for is enough for the agent to fill a lens
**Disproved if:** asked to add evidence to a lens made this way, the agent has to ask what
the lens means before it can start.
