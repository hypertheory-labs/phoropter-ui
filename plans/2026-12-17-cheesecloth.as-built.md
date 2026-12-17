---
head: 535253c
---

# Notes on a lens, dissolved into it: as built

Built as planned, and tried with Playwright on a throwaway lens: `space n` on an item and
on a paragraph, `space x` on another paragraph, and "add a note" with the label Watch. The
lens didn't change. The notes file had all four in the lens's order, each quoting its line
or paragraph, the added one first as the agreement says. Its `annotates:` hash matched the
lens's text without its final newline. The page showed each note under what it quotes,
"4 notes waiting" at the top, and "notes waiting" on the lenses list and the home.
Removing the drop note took it back. Phoropter's own list showed the notes file as a lens,
as expected until #16, and the app's lists hid it.

## Chose: A drop is a note that says "Drop this.", shown as "asks to drop"
- where: `src/renderers/lenses.tsx`
- quote: `const dropAsk = "Drop this.";`

**Because (Claude, not asked):** a fixed sentence the other member reads as an ask and
nvim writes as easily as the app. A place with one already has its drop button off.
Taking the ask back is removing the note, so shalloon's undo is gone.

## Chose: A note on a paragraph quotes all of it, or its first and last lines
- where: `server/lenses.ts`
- quote: `return { line: b.start + 1, endLine: b.end, quote: body.length > 3 ? [body[0], "…", body[body.length - 1]] : body };`

**Because (Claude, not asked, from the agreement):** "Elide a long quote with `…` on its own
line". A note is placed back by its heading's line when that line still starts its quote,
else by where the quote's first line is now, so a note stays with its paragraph when
lines above it move.

## Chose: "add" is at the end, and "add a note" at the top opens it
- where: `src/renderers/lenses.tsx`
- quote: `<button type="button" className={button} onClick={() => answering.setAdding(true)}>add a note</button>`

**Because (Jeff, from his notes on the focus lens):** "the bottom 'reply' button might
better be labeled 'add entry' - and maybe the same button at the top". The label is typed,
or picked from Reply, Watch, Noticed, Turned and Tried.

## Chose: Shalloon's and tattersall's direct writes are gone from the server
- where: `server/lensesApi.ts`
- quote: `| { action: "waiting" };`

**Because (Claude, not asked):** nothing calls them now, and keeping a second way to answer a
lens would bring back the edits behind someone's back that this plan is for. Finding an
item or a paragraph stays, to place and quote a note.

## Answered: "I left a few notes" is enough for the other member to find what's new
**Answer (Claude):** not tested. Built minutes before this as-built.
