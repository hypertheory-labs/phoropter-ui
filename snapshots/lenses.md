---
at: 61ee513
---

# A lens is a session, and the app's own

**View (Claude, from the plans, the lenses here and the conversations that shaped them; retaken under the view of what the app is for; not yet read by Jeff):**
a lens is the pair's whiteboard, never testimony, and it belongs to the app: phoropter
may draw one, but nothing in a lens is phoropter's format. Most lenses are sessions. One
is the focus: it says where the pair is heading, holds what should be close at hand, and
goes when the session ends. Nothing in a lens changes behind anyone's back: whoever built
it builds on; the other answers with notes beside it, which the builder reads, pushes back
on or carries out, and deletes. A lens goes away only when the pair agrees to it in
conversation.

Read this when a change touches lenses, or wants to write into one from somewhere new: a
new button, a key, an agent's habit, a panel. Or when a lens has stopped being a session
and turned into a drawer, and nobody's sure whether that's wrong.

How sure we are: the whiteboard and the notes, fairly. The notes protocol has had two
full rounds, one each way (Jeff's notes on the lens of where the app goes past phoropter,
dissolved by Claude; Claude's eleven notes on ui-tweaks, agreed and carried out), and the
stale-hash refusal caught a real collision while both were writing. The session, barely:
it's Jeff's thinking from 2026-12-17 and the morning after, and no lens here was made as
one. The lenses here now are drawers, and they hold something the pair needs anyway: "a
sort of shared junk drawer, a compost. Maybe it's just one file" (Jeff). Whether the
compost is a lens, or something beside the lenses, is open.

Evidence wanted: a session lens made at the start of some work and deleted at its end,
and whether the pair kept to it or drifted into a drawer. And where the drawer stuff went
meanwhile: one compost file, or the lenses again.

What it's for: knowing what a lens may hold and who writes it. The panels plan rests on
it, and so does reading lenses from `drafts/` instead of from phoropter's pages. It no
longer heads for phoropter's guide: the lens "where the app goes past phoropter" was
building that issue, and becomes a list of what the app owns.

- `snapshots/what-the-app-is-for.md`
    The larger view this one was retaken under: the app owns what only the workshop needs.
- `plans/2026-12-13-chiffon.md › A lens's page is drawn from its items, filtered by kind on the client`
    Where lenses started here: for collecting and reading.
    Against: drawn from phoropter's lens page, so phoropter still decides what a lens's
    items are. The app owns lenses in this view, not yet in its code.
- `plans/2026-12-13-chiffon.md › "+ lens" on every entry and every whole plan, on the local site`
    The builder building: still a direct write, and meant to be.
- `plans/2026-12-13-gabardine.md › "New lens" on the lenses page asks for a name and what it's for`
    Against: what it's for, not where it's heading. A session lens's sentence would be
    a direction ("here's where I'd like to head today"), and nothing asks for one.
- `plans/2026-12-13-corduroy.md › With no draft, the lenses lead, and one can be the focus`
    The session's first form: one focus, "like @latest", replaced, never appended.
- `plans/2026-12-13-corduroy.md › Tags, or more than one focus`
    One focus; tags would make a work queue.
- `plans/2026-12-13-damask.md › The focus holds while a draft is up`
- `plans/2026-12-17-moquette.md › Taken entries become a lens's items, taken lines labeled prose after them`
    Bringing things in from the survey, into a lens new or old.
- `plans/2026-12-17-shalloon.md › On a lens's page, each item can be dropped or given a note in place`
    Answering a lens in place. Its writes into the lens are gone since cheesecloth; its
    keys and buttons stayed.
- `plans/2026-12-17-tattersall.md › Every paragraph of a lens's intro and closing is a stop, with note and drop`
    Prose is answered as items are; a label is a chip, not a kind.
- `plans/2026-12-17-cheesecloth.md › Answering a lens writes notes beside it, in the annotating agreement's form`
    The center: Jeff, "I'm here editing this 'behind your back' and since there is not
    git history, it'll be really hard for you to see what I've done."
- `plans/2026-12-17-cheesecloth.md › One member leaves notes; the other dissolves them into the lens, then deletes them`
- `plans/2026-12-17-cheesecloth.md › While notes exist, editing the lens waits for them, as a courtesy`
    Against: a courtesy, not a lock. "edit" in the app, nvim, or an agent writing the file
    directly still changes a lens unsigned and unseen; the view holds only as far as the
    habit does.
- `plans/2026-12-17-cheesecloth.md › A lens's notes live beside it, and phoropter is asked to skip them`
    Against: an issue to phoropter (#16) for a file only the app reads. If lenses are the
    app's, phoropter needn't know about their notes at all.
- `plans/2026-12-17-cheesecloth.md › Writing into the lens from its page goes, except collecting`
    Against: "+ lens" and the cart still append while notes are waiting, so a lens can
    move under its notes. The notes' hash says so, and a loose note shows first, but
    nothing stops it.
- `server/lensesApi.ts`
    quote: `if ((await sha256Hex(current)) !== body.sha256) {`
    The guard on a whole-lens save, refused when the lens moved: chiffon's, and the one
    that caught the collision.
