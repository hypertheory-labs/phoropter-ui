---
head: 7529514
---

# The home is the session: the focus lens, the library beside it, and panels to dig in: as built

Built as planned, and tried in headless Chromium on this repository. The home opened on
the focus lens, "where does code fit", as panel 1, under it one view that meets it
(seeing-code, "1 landed since", because both reach the same files). Its item opened
velveteen as panel 2, scrolled to the entry; that entry's "file page" opened panel 3, and
a third plan panel 4. At 1100 pixels wide the first two folded to spines, their titles
running down them. With the focus cleared, the home asked "What do you want to work on?"
and nothing else. In the library, a probe lens made the focus, `a` on the seeing-code view
brought `snapshots/seeing-code.md` into it, and the probe then met that view; the probe
was deleted and Jeff's focus put back. "How routing works in this app" drew all eleven
items from its file, each resolved through phoropter's lists, none unresolved. The guards
test tries the new list, and a plain reference climbing out or into `drafts/` and `.git/`.

## Chose: The panels are kept in `p` as a list the router writes as JSON
- where: `src/renderers/session.tsx`
- quote: `` return stack.length ? `${pathname}?p=${encodeURIComponent(JSON.stringify(stack))}` : pathname; ``

**Because (Claude, not asked):** TanStack Router reads and writes search parameters as JSON,
so `?p=a&p=b` came back as one string and the stack fell apart. Writing the list the way
the router does keeps the address readable as the router has it, and back still works.

## Chose: A covered panel shows its spine; a half-covered one shows its edge
**Because (Claude, not asked):** each panel is `sticky` at its spine's offset, so the next one
slides over it as the row scrolls, Matuschak's way. A spine, the title written down it,
appears only once a panel is covered to its last 40 pixels; until then its left edge shows.
How it feels on Jeff's screen is the taste the plan left open.

## Chose: `lenses/` is the app's own list too
- where: `src/renderers/session.tsx`
- quote: `From <code>drafts/lenses/</code>, last touched first. One is the focus: the session.`

**Because (Claude, not asked):** the header's "lenses" link and old addresses still lead there,
and phoropter's list is no longer read. Each lens has "make this the focus".

## Chose: The start asks where you're heading first, the name second
**Because (Claude, not asked):** the sentence is what the session is; the name is only the
file's. The box is focused on the sentence. Its first paragraph becomes the lens's intro,
and a label before a colon there still shows as a chip.

## Chose: In the library, `f` makes a lens the focus, and opening anything with a session opens a panel
**Because (Claude, from the plan's "make this the focus is there"):** the deck waits, so the
library is where another lens is picked. Without a session, opening still goes to the page,
since there's no panel 1 to put a panel past.

## Chose: A new lens's repository line is found by the server
**Because (Claude, not asked):** the first commit came from phoropter's lens list, which isn't
read now; the server asks git for it (`git rev-list --max-parents=0 HEAD`).

## Chose: A view meets a lens through its evidence's entries and files, one step
**Because (Claude, not asked):** a view's page gives each piece of evidence's entry (`target`),
its file (`place`), and what an entry reaches (`reaches`); a lens's resolved entries give
the files their anchors are at. A shared entry or file is a meeting, and the page says
which ("both reach `server/notes.ts`"). A view the lens holds meets it too.

## Chose: Prose bullets and unresolved references show as written, in red, with why
**Because (the plan: never hidden):** a lens's line that isn't a reference ("Not a
reference: a line of prose, as written") is still a line someone wrote.

## Answered: With the session on the screen, the pair opens the app on the same thing
**Answer (Claude):** not tested. Built minutes before this as-built; it needs days of Jeff
opening the app.

## Answered: Walking phoropter's links resolves a lens as well as phoropter's lens page did
**Answer (Claude):** held for the one lens checked. "How routing works in this app" resolved
all eleven items, as phoropter's page had, with no visible wait; as-builts and an entry
whose title holds code (`page:<kind>`) resolved too. Not tested on a large lens.
