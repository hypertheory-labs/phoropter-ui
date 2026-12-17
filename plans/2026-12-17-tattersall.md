---
base: 9d4fe5c
revisits: plans/2026-12-17-shalloon.md
---

# A lens's paragraphs are stops too

Shalloon made each item of a lens something to drop or give a note. But the lenses here
are mostly prose: the magnet lens has two items and a dozen paragraphs, each one a
noticing with who said it. Jeff (2026-12-17): "if the first word of a paragraph ends in
a colon, then it is an 'entry' and I can navigate through them, and add notes or drop?"
And: "is this something we can *try* here, and then ask phoropter ... if this makes
sense for the format?" So this is tried as UI, with no change to phoropter, and the lens
"Where the app goes past phoropter" holds it until it has had use.

## Decision: Every paragraph of a lens's intro and closing is a stop, with note and drop
- where: `` plans/2026-12-17-shalloon.md › On a lens's page, each item can be dropped or given a note in place ``
- where: `src/renderers/lenses.tsx`
- quote: `function Reply() {`

**Because (Jeff, then Claude):** every paragraph, labeled or not, since each is already
a unit. `j`/`k` move through the intro's paragraphs, the items and then the closing's,
in the order they're written. `space n` and `space x` act on a paragraph as on an item.
The reply box stays the last stop.

## Decision: A label is shown, not counted as a kind
**Because (Claude, not asked):** a paragraph that starts with a few words, an optional
`(source)` and a colon (`Noticed:`, `Turned (Jeff, then Claude, 2026-12-13):`) shows
the label as a small chip, like an item's kind. Nothing filters by it, and "Note: the
port moved" shows a chip too, which does no harm. Labels as kinds, filtered and known to
the agent, are phoropter's to decide.

## Decision: A note on a paragraph is a reply right after it
**Because (Claude, not asked):** prose has nowhere to nest a note, so a note becomes the
next paragraph, `Reply (Jeff, 2026-12-17): …`, the same shape as shalloon's reply at the
end. There's one word for answering, whether you're answering the whole lens or one
paragraph of it.

## Decision: The server finds a paragraph by counting, checked by its first words
- where: `server/lenses.ts`
- quote: `export function itemLines(text: string, reference: string, nth = 0): [number, number] | undefined {`

**Because (Claude, not asked):** the client says which paragraph it is (the third of the
closing, say) and how it starts. The server counts paragraphs in the markdown, skipping
the title, the front matter and the items, and refuses if that paragraph doesn't start
the same way, or if the lens's hash is stale. Counting is safe because the hash says
the file is the one you saw. The first words catch prose that phoropter draws
differently from how it's written, such as a list or a code block in the closing.

## Decision: Dropping a paragraph someone else wrote doesn't ask first
**Because (Jeff, then Claude):** it drops, with the same undo as an item. Jeff: lenses
"are always seen as more 'white board, scratch plans' than 'actual records'". Phoropter's
profile says the same: a lens is someone's way of reading the plans, never testimony.
Pruning is the point, and the undo is there.

## Decline: Labels as kinds, with filters
**Because (Jeff):** "does it *need* to be part of phoropter now?" No. It goes in the lens
"Where the app goes past phoropter", with the vocabulary the lenses here have grown, for
when it's taken to phoropter.

## Guess: Paragraphs get answered as often as items
**Disproved if:** after a week, notes and drops land on items and almost never on
paragraphs. Then the prose is for reading, and stops there only get in the way of `j`.
