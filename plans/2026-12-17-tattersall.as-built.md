---
head: ebcbc29
---

# A lens's paragraphs are stops too: as built

Built as planned. It was tried with Playwright on a throwaway lens with a labeled
paragraph in the intro, an item, and two paragraphs in the closing: `j` reached the
labeled paragraph, `space n` replied to it (the reply landed right after it), `space x`
dropped the last paragraph, and "undo" put it back. The file read right after each step.
On the magnet lens, read only, there are 23 stops and 14 labels, among them "Maybe the
answer".

## Chose: A paragraph's reply and drop show on hover or under the cursor
- where: `src/index.css`
- quote: `.prose-actions { opacity: 0; }`

**Because (Claude, not asked):** with two buttons always showing beside every paragraph,
the magnet lens would carry two dozen of them. Items keep theirs showing; prose is read
more than it's answered. The keys work either way.

## Chose: The label leaves the text for the chip, and its source goes after it, in grey
- where: `src/renderers/lenses.tsx`
- quote: ``const labelled = /^([A-Z][\w'’ ]{0,30}?)(\s*\([^)]*\))?:\s+/;``

**Because (Claude, not asked):** a chip beside "Noticed: …" would say it twice. Only a
label in the paragraph's first run of plain text is taken. "Heard, from phoropter (…)"
has a comma, so it stays text.

## Chose: How a paragraph starts is checked as a prefix
- where: `server/lenses.ts`
- quote: `return said && firstWords(lines.slice(b.start, b.end).join(" ")).startsWith(said) ? { b, lines } : undefined;`

**Because (Claude, not asked):** the page sends the paragraph's whole text, and the
server compares its first letters and digits, punctuation and markdown aside. The first
version wanted exactly 24 on both sides, and a short paragraph failed it in the tests.

## Answered: Paragraphs get answered as often as items
**Answer (Claude):** not tested. Built minutes before this as-built.
