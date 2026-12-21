---
at: 14d9925
---

# Icons sit beside the words, named for what they mean, and borrowed with credit

**View (Claude, from lockram, the icons lens and NoviAir's own repository, at Jeff's ask: "I need to redo them, or make sure we are doing correct attribution"; taken 2026-12-21, as this repository's last take before the app goes home to phoropter (#2); not yet read by Jeff):**
an icon is a help to the eye, never the word: it sits before the word it goes with, on a
button or a library row, and the words stay, because they're the record's vocabulary
(the kind chips, the modes, the work are words only). Each icon is a file in `src/icons/`
named for what it means, not what it shows (`enhance.svg`, not `expand.svg`), so a
picture can be swapped for a better one with no code changed, and it's drawn as a CSS
mask in the text's colour, so it follows the theme and never needs `innerHTML`. A name
with no file draws as a loud magenta square on purpose: a hole is found by looking, not by
reading code. The files are borrowed, one set so they look like each other (NoviAir, CC BY
4.0), and borrowing them is owing their author credit wherever they go: in the source, and
in whatever ships them.

Read this when an icon is added, swapped or removed; when a word is about to be replaced by
a picture ("icons there might be distracting", Jeff, of the mode line); when files come
from a new set or a new author; and when the app is built into something that ships
without its source, which is where credit is easiest to lose.

How sure we are: the shape, fairly: one plan (lockram), an hour of Jeff using it in the
scratch ("gorgeous!"), and nothing since has wanted an icon in a word's place. The set,
not at all: NoviAir was a placeholder found that afternoon ("I don't know if I'll stick
with these, but good placeholders for now - I will follow whatever the license says"), and
Jeff has Noun Project files he may swap in by name. Whether a row's icon is read before its
words (lockram's Guess) is untested. The credit, less than we thought: read against
NoviAir's repository on 2026-12-21, it falls short (see Against).

Evidence wanted: an icon Jeff reads before its word, or one he never notices; a swap done by
replacing a file and nothing else; a second set mixed in, and whether it shows. And the
credit, correct in the source and carried into every build that ships the files.

What it's for: keeping the icons replaceable and their credit honest while the set is still
a placeholder, and the rule the icons are held to when the client is embedded in phoropter
(#2): there the bundle ships inside a binary installed with `go install`, and the credit has
to go with it.

Still open, and not a backlog: `theme-system` has no file and draws loud on the theme
button when the theme follows the system; `make-focus` has a file and no place; a sprout
for tending, if the work ever gets an icon (Jeff: "I do want to find a sprout for
tending. haha").

- `` plans/2026-12-19-lockram.md › Icons are our own SVGs in `src/icons/`, named for what they mean, drawn as a CSS mask ``
    The rule: a file per meaning, a mask in the text's colour, no `innerHTML`.
- `plans/2026-12-19-lockram.md › A name with no file yet draws loud, a pulsing magenta square`
    Jeff's ask, "something hideous and very noticeable": the holes show themselves.
- `plans/2026-12-19-lockram.md › Buttons carry an icon before their word, and the words stay`
- `plans/2026-12-19-lockram.md › Icons in place of the words: on buttons, the kind chips, the top bar`
    Declined: the words are the record's vocabulary.
- `plans/2026-12-19-lockram.md › The mode line shows the mode's first letter in a box, and no icons`
    Where a picture would distract, a letter.
- `plans/2026-12-19-lockram.md › Icons for the work on the mode line, or its letters`
- `plans/2026-12-19-lockram.md › The library's rows carry their kind's icon, beside both lines, and the chosen row is a quiet tint with a bar`
- `plans/2026-12-19-lockram.md › A row's icon is read before its words`
    Not tested.
- `src/app/Icon.tsx`
    quote: `data-icon-missing={name}`
    The loud square: a name with no file.
- `src/icons/LICENSE.md`
    quote: `From NoviAir by Novissium (https://github.com/Novissium/NoviAir), licensed CC BY 4.0`
    Against: the credit falls short of what NoviAir asks, in three ways. Its README asks
    for the line "Icons: NoviAir by Novissium – https://novissium.com", and ours names
    the GitHub address instead. Ours says the SVGs are "unchanged apart from the wrapper",
    but they came through Iconify, which moves the stroke attributes from `<svg>` onto the
    path, and CC BY asks that changes be said. And the credit lives only in the source: the
    running app shows it nowhere, and a built bundle carries the files without it.
- `src/app/theme.tsx`
    quote: `theme === "light" ? "theme-light" : "theme-system"`
    A hole left loud on purpose: following the system has no picture yet.
