---
base: f8346c7
revisits: plans/2026-12-17-shalloon.md
---

# Notes on a lens, dissolved into it

Shalloon and tattersall answer a lens by writing into it: a note under an item, a reply
after a paragraph, a drop. That works, but then nobody can tell what changed. Jeff
(2026-12-17): "I'm here editing this 'behind your back' and since there is not git
history, it'll be really hard for you to see what I've done." Then: "new entries and
notes could just be added to {lens-name}.notes.md - so a minor version of our annotation
protocol - and I could say 'I left a few notes' and you could dissolve them back into the
lens after you've read them". It's the way drafts already work, and nvim already speaks it.
And it's a courtesy, not a lock: "it doesn't block either of us from just editing the
files". Either member of the pair can be on either side: "I *could* say 'Hey, I created a
lens - can you take a look at it?' and you'd make some notes" (Jeff).

## Decision: Answering a lens writes notes beside it, in the annotating agreement's form
- where: `` plans/2026-12-17-shalloon.md › A notes file beside a lens, under the annotating agreement ``
- where: `server/annotate.ts`
- quote: `export type Target = { kind: "draft"; sha256: string } | { kind: "plan"; file: string };`

**Because (Jeff):** the buttons and keys stay, but what they write goes to the lens's
notes, never into the lens. "note" on an item quotes its line. "reply" on a paragraph
quotes the paragraph (its first and last lines, with `…` between, when it's long).
"drop" is a note that says to drop what it quotes. The box at the end, now "add", is a
note with no quote, starting with a label you choose: Reply, Watch, Noticed. Each note
is headed with who wrote it, as on the draft. A notes file that exists is the whole
signal that something's new. "I left a few notes" says it in chat, and a session that
starts cold sees the file. The app is one way to write them. The other member writes
the same file directly, or from nvim.

## Decision: One member leaves notes; the other dissolves them into the lens, then deletes them
**Because (Jeff, then Claude):** as with a draft's notes, said by role, not by who:
"one member of the pair does X, and the other in response does Y" (Jeff). The one who
reads the notes takes in each one, answers it, or carries it out (so a drop is done by
someone who read it, and nothing disappears unread), then deletes the notes file. What
mattered is in the lens by then, in its own words. Mostly Jeff leaves notes and Claude
dissolves them, but a lens Jeff made can take Claude's notes the same way.

## Decision: While notes exist, editing the lens waits for them, as a courtesy
**Because (Jeff):** "it's a courtesy". The agreement says a file with notes stays fixed,
because quotes come loose. Here it's a habit, not a lock: whoever wants to edit the lens
dissolves its notes first, and "+ lens" still appends. If the lens moves anyway, the
notes' `annotates:` hash says so, and a note whose quote came loose shows first, as on
the draft.

## Decision: The lens's page shows its notes in place, and lists show that a lens has notes
- where: `` plans/2026-12-17-tattersall.md › A note on a paragraph is a reply right after it ``
- where: `src/renderers/lenses.tsx`

**Because (Claude, not asked):** a note shows under the item or paragraph it quotes, and
an added one shows at the end, each with edit and remove, as on the draft. Phoropter
doesn't serve a lens's notes, so the app's server reads the file and places each note
by its quote. That goes in the lens "Where the app goes past phoropter". The lenses list
and the home's lenses say "notes waiting" beside a lens with notes.

## Decision: A lens's notes live beside it, and phoropter is asked to skip them
**Because (Jeff, then Claude):** `drafts/lenses/<name>.notes.md`. Jeff: "I'd 'see it'
better that way, if actually looking at the file system". It's also where annotations.nvim
puts notes for any file, so a lens annotated in nvim and one annotated in the app share
a file, as dimity made drafts do. Phoropter lists every `drafts/lenses/*.md` as a lens,
so it's asked in an issue to skip `*.notes.md`, as it does in `plans/`. Until then,
phoropter's list shows a notes file as a broken lens; the app hides it from its own.

## Decision: Writing into the lens from its page goes, except collecting
**Because (Claude, not asked):** shalloon's and tattersall's direct writes (note, drop,
reply, by item and by paragraph) are replaced by notes. "+ lens" and "edit" stay: a lens
is still yours to build and to edit whole. Finding an item or a paragraph by counting
stays too, now to place a note.

## Guess: "I left a few notes" is enough for the other member to find what's new
**Disproved if:** one of the pair still says "I changed X" in chat, because what changed
wasn't something a note could say, or notes sit undissolved past the session they were
left in.
