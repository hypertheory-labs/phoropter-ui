---
base: ec15ea2
---

# Dark mode

Jeff, on a rainy, dark Cleveland evening with tired eyes: "I'm gonna need dark mode." Small
enough for a plan without a draft; the agent said so.

## Decision: Dark is the palette flipped, in one block of CSS
- where: `src/index.css`
- quote: `@import "tailwindcss";`

**Because (Claude, not asked):** Tailwind 4 gives every color as a CSS variable, and the app
uses seven scales and white. Under a `dark` class on the page, each scale is flipped end
to end (50 for 950, 100 for 900, and so on, 500 staying), and white becomes the darkest
stone. Every component goes dark with no change to it, and Jeff tunes it in one place.
Tinted backgrounds become dark tints and tinted text becomes light, which is the point of
flipping rather than inverting.

## Decision: The code view stays dark in both
- where: `src/renderers/phoropter.tsx`
- quote: `<pre key={i} className="overflow-x-auto rounded bg-stone-900 py-2 text-xs leading-5 text-stone-100">`

**Because (Claude, not asked):** it's already dark, and a flipped palette would turn it
light in dark mode. It gets fixed colors of its own.

## Decision: It follows the system, with a toggle saved in settings
**Because (Claude, not asked):** "system" by default, and a toggle in the tab bar cycles
system, light, dark. The choice is in the settings file, like everything the app keeps
(cambric), and copied to the browser's storage only so the first paint isn't light for a
moment before the settings arrive.

## Decline: `dark:` variants on each element
**Because (Claude, not asked):** a few hundred class edits that every new component would
have to repeat, and that Jeff would have to chase to tune a color.

## Guess: Flipping the scales reads well everywhere without touching a component
**Disproved if:** some screen comes out unreadable in the dark and needs a component
changed, not the palette.
