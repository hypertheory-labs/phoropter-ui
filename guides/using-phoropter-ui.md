# Using phoropter-ui

Phoropter is the record: plans, as-builts and views, read-only, kept beside the code,
worth more as it grows. Phoropter-ui is the workshop where that record gets made. It reads
phoropter's site as a client and adds what only the work needs: lenses, and the notes a
pair (a person and an agent, usually) answer each other with. This guide is for whoever
works with it: a person at the app, or an agent in the repository beside them.

## Running it

It works on one repository at a time: the one it's started in. Phoropter's site has to be
running there (`phoropter`, and `phoropter url` says where).

```sh
cd ~/projects/phoropter-ui && deno install && deno task build   # once, and after pulling
cd ~/projects/your-repository
deno run -A ~/projects/phoropter-ui/server/main.ts               # 127.0.0.1:4280, or the next free port
```

Open the address it prints, in a browser. It checks first that it's in a git repository
and that phoropter's site answers, and says why when it can't start. A shell alias makes it
one word in any repository. To work on the app itself, `deno task serve` in its own
directory runs it with Vite; `PHOROPTER_UI_REPO` points either at another repository.

## The home: four kinds of work

The work is four kinds, and the home has a face for each, switched by the words in the
top bar ("session · views · questions"), or from the library, whose first rows are the
faces:

- **A session:** a lens heading somewhere, the focus. When a draft is up, the home is the
  draft instead (see "Answering a draft"), and the mode line says "drafting". With no focus
  and no draft, the home asks one thing: "What do you want to work on?" `i` goes into the
  box. Your sentence becomes a lens, and the focus.
- **Views to tend:** every view, last taken first, each with how many entries landed since
  its take and in which plans. A view far behind is either work waiting or a view nobody
  holds anymore; its page says what changed, and a retake starts there.
- **Open questions:** the guesses landed plans left open, under their plans. One can start
  a session: a lens holding the guess, made the focus.

Panel 1 is an outline: a line per thing, no buttons, taken in at a glance. A line opens in
the second column, beside it, where the detail and every button are; each column is half the
window, the second waiting empty until something opens. That's the ground: what you're shaping.

Everything you weigh is raised over it, in one sheet, while the ground dims and stops
taking clicks: the library's results, code (enhance), and any link followed out
of panel 2. Links followed inside the sheet go on there, each step on its header's trail;
`esc` steps back, and `a` brings what it shows into the session, or, with an entry picked by
`j`/`k`, what that entry names (a view's evidence brings its view along). "copy this path", in panel
1's header, copies what's open in words and the address that opens the same screen: paste
it to the other member and you're looking at the same thing.

## Keys

The keys have four modes, and the mode line at the bottom left always says which, where,
and what the work is (sarcenet):

- **Normal**: the panels or a page. Keys move, and act on the cursor.
- **Insert**: a text box. `esc` leaves it and keeps what's typed.
- **Weighing**: something raised over an inert ground: the sheet, the library, enhance.
  `esc` steps back out.
- **Looking**: shift held. Letting go is the way out, and `P` pins the look, which makes it
  Weighing.

The **work** is what the keys are for: in a session (the focus), tending views, sorting
questions, or exploring when none. The work decides which acts there are (`a` brings in
only in a session), never what a key means. Clicking the mode line lists what the current
mode's keys do where you are, and what the work adds. A key marked in amber is one that's
odd now: another key does the same act, or it means something else by the work. One is
left: `enter` on a page outside the panels does nothing yet.

`space` is the leader (`ctrl+space` in a text box); after a pause, which-key lists what
follows, then **the stop's buttons, numbered** in the order they're drawn (its own and those
of the stops inside it): `space` and the number presses one, so every button has a key and
you read its label first. Below them, the keys the current mode takes with no leader.
Bare keys open, look and add; taking away and ending (drop, set the focus down) is always
two keys. Without a leader, outside a text box:

- `j`/`k` move between entries in the current panel; `h`/`l` move between panels. In a lens
  item's panel each anchor is a stop too, and in a view each line of code an entry reaches,
  so `enter` there opens that code in enhance; `z` on the item itself opens its first
  anchor's. A lens's header, its title and buttons, is its first stop. Entering a panel lands
  on its first stop, or on the one you left there. `ctrl+d`/`ctrl+u` scroll half a screen.
- The cursor is the browser's focus: Tab goes on from it through that stop's buttons, and
  Tab into another stop moves the cursor there.
- `enter` goes in: a line opens to the right; on code, the code opens in its file (the
  overlay, "enhance"), and `esc` comes back to the same place. On a button Tab has reached,
  `enter` presses that button.
- `z` enhances the stop's code: on an entry, its first. On a view, `z` opens its takes,
  oldest first, each against the one before (`←` `→` step). `enter` goes, shift looks, `z`
  enhances.
- `a` brings the stop under the cursor into the session, in the panels and the sheet alike:
  the entry it links to, or the panel's own page. On a page outside the panels, it asks
  which lens.
- `backspace` closes the current panel, or steps back in the sheet.
- `esc` steps back out of what you're weighing: along the sheet's trail, to the library you
  came from, then to the lens.
- **Holding shift** looks at what a link names (the one under the pointer, or the first in
  the entry under the cursor, whichever moved last) over the panels; let go and it's gone,
  with nothing opened. A stop with no link into the site shows itself, wide: how a table
  too wide for panel 1 gets read. `shift+a`, while looking, brings it into the session.
  `P`, while looking, pins it: a page is raised in the sheet, a stop stays, scrolled with
  `j`/`k` and `ctrl+d`/`ctrl+u`, until `esc`. Never in a text box.
- In panel 1, each of the lens's paragraphs (a note, a list, a table) is a stop, and `enter`
  opens it to the right, where it's replied to or dropped. The lens's heading opens the lens
  as a whole: its file, its commit, its notes, and what's done to the whole of it (edit, a
  note, set the focus down, drop). Its contents stay in panel 1; "as a page" shows them whole.

With the leader: `e` the library, `F` change the focus, `n` note, `x` drop, `y` copy for the
other member, `r` refresh, `h` home (the draft, when one is up), `1`–`9` the stop's buttons. The faces
are in the library; gathering into a session is the library's `@` and `?`.

## The library

`space e`: a palette in the middle of the screen. Its first rows are the faces, "Views to
tend" and "Open questions": `enter` turns to one. Out of a session it lists the lenses:
picking one is the job: `enter` makes a lens the focus, `o` opens it to look at without
changing the session, and in `space F` `enter` on the focus goes back to it (`f` sets it down). In a session it lists the views, and never the lenses; changing the
focus is its own act (`space F`: "It ends the session you're in"). In a session, `enter`
weighs a row in the sheet, with the palette waiting behind it, query and all; `esc` comes
back to it. Out of one, `enter` opens it to the right, or as a page. `l` unfolds a view's
evidence or a plan's entries, and `o` opens a row to the right, in a session or out. `a`
brings in the row, or, in the sheet, a view's piece of evidence, which
brings its view along so it lands under it. Prefixes narrow it: `@` views, `?` open questions, `#`
code by path; plain words find plans, entries, views and files.

## Lenses

A lens is the pair's whiteboard for one session, never testimony. It lives in
`drafts/lenses/<name>.md`, which isn't in git: nobody else ever sees it, and phoropter
doesn't read it.

```markdown
---
repository: 52f3fb6
---

# How a lens ends

Heading (Jeff and Claude): what a lens holds, how it ends, and who said what in it.

- `plans/2026-12-18-tussah.md › Holding shift looks at what a link names, and letting go puts it away`
  Why it's here: the note under an item is its why.
- `snapshots/lenses.md`
- `snapshots/lens-schema.md` (new)
- `server/lensesApi.ts`

Noticed (Claude): a paragraph after the items, its label a chip in the app.
```

- **Its first paragraph is where it's heading.** "New lens" and the home's question ask for
  it.
- **An item is a reference:** an entry (`plans/<file>.md › <title as written>`), a whole
  plan, a view (`snapshots/<name>.md`), or a file. `(new)` after a view's reference is a
  view not taken yet; the items written after it are its evidence.
- **Every item carries a why,** the indented note under it. One without shows "no why", and
  the other member can ask: "Why is this here?"
- **The app arranges it by view:** working within (the views it names, each with the items
  its evidence holds), views to take, the bucket (what no view holds: noise to drop, an
  anchor too weak to land, or evidence for a view nobody has taken), and the views it only
  touches. The bucket is the gap a draft is about.
- **One lens is the focus:** `drafts/lenses/focus.md`, a symlink to it. One, replaced, never
  a list.

### Nothing changes behind anyone's back

Whoever built a lens builds on it. The other member answers with notes beside it, in
`drafts/lenses/<name>.notes.md`, in the
[annotating agreement](https://github.com/JeffryGonzalez/annotations.nvim)'s form: a note on
an item or a paragraph, "Drop this.", "Why is this here?", or a labeled note on the whole
lens. The builder reads them, pushes back, answers or carries them out, and deletes the
file. It's a courtesy, not a lock: dissolve a lens's notes before editing it.

### How a lens ends

A lens lives for a session. When the session ends, in a plan, a view taken or retaken, or
nothing, what's worth keeping goes into a view, a plan or a guide, or into your own notes,
and the lens goes. "Drop this lens." is a note on the whole lens: the lens leaves the
asker's library at once, and goes between sessions, never mid-session. "set the focus down"
ends the session and keeps the lens. Both are on the lens as a whole: `enter` on its heading.

## Answering a draft

The draft is the agent's proposal, answering the session, and while one is up it's what
you're dealing with: the home is the draft (drugget), and the top bar's draft chip and
`space h` go there. Panel 1 is its outline, each entry marked "? asks you" while it has a
question open, and its last line the session's lens. An entry opens beside it with its
questions first, each with its fallback, then the entry, where you note it or bring it into
a lens. The title opens the draft as a whole: its files, a note on the whole, copy for
Claude, the intro in full. Answer a question,
or say "fallback's good": either way the outline marks it attended to ("✓ answered", "✓
fallback stands"), so none is missed. Silence still means the fallback stands. Holding
shift over what it cites looks without losing your place.

## For an agent working with it

- **At a session's start,** look for `drafts/lenses/*.notes.md` and answer them, and list
  the lenses left from earlier sessions: keep going, fold into a view, or let go, decided
  with the person, never alone. Carry out a "Drop this lens." the person left.
- **Write lenses through the files,** in the format above; a lens you hand over carries a
  why on every item. Answer someone else's lens with notes beside it, never inside it.
- **Read the ground before drafting:** open a draft with what it stands on (the views its
  anchors reach, how far behind, any Against near what it touches) and what it moves. In
  an as-built, say what the ground turned out to be.
- **Sign as yourself.** The app signs a note with the name in its settings, the person's;
  until it signs for an agent, write your notes to the file directly, signed as you.

## What it writes

In the repository, only `drafts/`: notes, lenses and the focus link, and never a draft, a
plan or git; outside it, its own settings file. It reads git without changing it. Every
write comes from its own page, on loopback. A page's markup never runs. It deletes no
lens: a lens goes by hand. `snapshots/writes-and-trust.md` is the view this rests on.
