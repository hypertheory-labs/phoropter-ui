---
head: fcb8d6e
---

# Dark mode: as built

Built as planned, and turned on for Jeff that evening: his settings say `dark`. The agent
looked at two pages in the dark, flannel's as-built and a lens, before handing it over.

## Chose: The flipped values are written out, generated from Tailwind's own
- where: `src/index.css`
- quote: `/* Dark mode (velveteen): every scale flipped end to end, so each component goes dark`

**Because (Claude, not asked):** a variable can't be defined as another scale's while that
one is being redefined too, so each flipped value is written out, taken from Tailwind's
`theme.css`. A Tailwind upgrade that changes the palette leaves these as they were, which
is the right failure: dark mode stays as Jeff tuned it.

## Chose: A `dark` variant is declared, for the rare element that needs its own
- where: `src/index.css`
- quote: `@custom-variant dark (&:where(.dark, .dark *));`

**Because (Claude, not asked):** Tailwind 4's `dark:` follows the system by default; this
makes it follow the toggle. Nothing uses it yet.

## Answered: Flipping the scales reads well everywhere without touching a component
**Answer (Claude):** not tested. Two pages seen in screenshots, both readable; the draft,
the prompts, the notes, the editors and the code view haven't been looked at in the
dark, and Jeff has had it for minutes.
