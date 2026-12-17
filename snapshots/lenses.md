---
at: c20213c
---

# Lenses

**View (Claude, from the plans, the lenses here and the conversation that shaped them, not yet read by Jeff):**
a lens is the pair's whiteboard, never testimony, and nothing in one changes behind
anyone's back. Its owner builds it ("+ lens", "new lens", "edit"); anyone else answers it
with notes beside it, which the other member reads, pushes back on or carries out, and
deletes. One lens at a time is the focus, and a lens goes away only when the pair agrees
to it in conversation.

Read this when a change touches lenses, or wants to write into one from somewhere new: a
new button, a key, an agent's habit. Start from the evidence nearest the change; the
turns below are where the view came from in one afternoon.

How sure we are: the shape, fairly. The notes protocol has had two full rounds, one each
way (Jeff's notes on the lens of where the app goes past phoropter, dissolved by Claude;
Claude's eleven notes on ui-tweaks, agreed and carried out), and the stale-hash refusal
caught a real collision while both were writing. What it doesn't settle: it rests on
courtesy, and the weak places are where courtesy isn't asked (see Against).

Evidence wanted: a week of lenses the agent wrote and Jeff answered, or the other way.
Either a lens changed behind someone's back and it mattered, or nobody missed the history.

What it's for: knowing what a lens may hold and who writes it, while phoropter decides
how much of it is format. It may graduate into phoropter's guide (the lens "where the app
goes past phoropter" is building that issue), or be retaken if lenses turn out to be the
UI's alone.

- `plans/2026-12-13-chiffon.md › A lens's page is drawn from its items, filtered by kind on the client`
    Where lenses started here: for collecting and reading.
- `plans/2026-12-13-chiffon.md › "+ lens" on every entry and every whole plan, on the local site`
    The owner building: still a direct write, and meant to be.
- `plans/2026-12-13-gabardine.md › "New lens" on the lenses page asks for a name and what it's for`
- `plans/2026-12-13-corduroy.md › With no draft, the lenses lead, and one can be the focus`
- `plans/2026-12-13-corduroy.md › Tags, or more than one focus`
    One focus, "like @latest"; tags would make a work queue.
- `plans/2026-12-13-damask.md › The focus holds while a draft is up`
- `plans/2026-12-17-shalloon.md › On a lens's page, each item can be dropped or given a note in place`
    The first turn: answering a lens in place. Its writes into the lens are gone since
    cheesecloth; its keys and buttons stayed.
- `plans/2026-12-17-tattersall.md › Every paragraph of a lens's intro and closing is a stop, with note and drop`
    Prose is answered as items are; a label is a chip, not a kind.
- `plans/2026-12-17-cheesecloth.md › Answering a lens writes notes beside it, in the annotating agreement's form`
    The second turn, and the view's center: Jeff, "I'm here editing this 'behind your
    back' and since there is not git history, it'll be really hard for you to see what
    I've done."
- `plans/2026-12-17-cheesecloth.md › One member leaves notes; the other dissolves them into the lens, then deletes them`
- `plans/2026-12-17-cheesecloth.md › While notes exist, editing the lens waits for them, as a courtesy`
    Against: a courtesy, not a lock. "edit" in the app, nvim, or an agent writing the file
    directly still changes a lens unsigned and unseen; the view holds only as far as the
    habit does.
- `plans/2026-12-17-cheesecloth.md › Writing into the lens from its page goes, except collecting`
    Against: "+ lens" still appends while notes are waiting, so a lens can move under its
    notes. The notes' hash says so, and a loose note shows first, but nothing stops it.
- `server/lensesApi.ts`
    quote: `if ((await sha256Hex(current)) !== body.sha256) {`
    The guard on a whole-lens save, refused when the lens moved: chiffon's, and the one
    that caught the collision.
