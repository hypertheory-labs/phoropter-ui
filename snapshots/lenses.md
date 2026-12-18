---
at: ed5970e
---

# A lens lives for a session, and holds what a draft would weigh

**View (Jeff and Claude, from the plans, a day of sessions begun and ended, and the lens "How a lens ends"; retaken after marocain, tussah, grenadine and pique, at Jeff's ask):**
a lens is the pair's whiteboard for one session, never testimony, and it belongs to the
app. It says where the pair is heading and holds the evidence a draft would weigh, each
item with a why. The app arranges it by the views that hold its items; what no view holds
is the bucket, the gap a draft is about, and either of the pair can take a thing out
before "LGTM, create a draft". A lens lives for the session: when a plan lands, what the
plan didn't take is carried into the next lens, folded into a view, or let go, said in
chat. What should outlive it goes into a view, a plan or a guide, since `drafts/` isn't in
git. Nothing in a lens changes behind anyone's back: the other answers with notes beside
it, and a lens goes only when the pair agrees, never mid-session.

Read this when a change touches lenses: a new button, a key, an agent's habit, a panel.
When a session ends and its lens is still there. Or when a lens has turned into a drawer,
which is now a sign the session it served is over.

How sure we are: the session, fairly, after one day of it. Five session lenses were
started and ended on 2026-12-18: one by Jeff from the empty home ("AND IT WAS AN AMAZING
FEELING"), one from the questions face the day it landed, two seeded from another's
remainders. Two ended in plans (tussah, pique), their remainders carried or let go in
chat; a showboat was deleted when "its time has come". The whiteboard and the notes,
fairly: two rounds each way, and a collision caught. What a day doesn't settle: whether
the habit holds across sessions with a fresh instance of Claude, who has only the files.
The compost found its own place: Jeff keeps a junk drawer of his own, outside `drafts/`
and outside git (`junk-drawer.md`, ignored), to point Claude at.

Evidence wanted: a week of sessions begun at the home and ended in a plan, a retake or
nothing, with no lens outliving its session unasked. And a lens handed over, senior to
junior ("here's a starter lens"), with a why on every item.

What it's for: knowing what a lens may hold, who writes it, and how it ends. The next
plan builds on it ("why?" on an item with no note, a lens dropped by a note, clearing the
focus), and so does the conversation about who signs what Claude writes. It may graduate
into a guide once it stops changing shape; it changed three times on 2026-12-18.

- `snapshots/what-the-app-is-for.md`
    The larger view this one was retaken under: the app owns what only the workshop needs.
- `plans/2026-12-13-chiffon.md › A lens's page is drawn from its items, filtered by kind on the client`
    Where lenses started here: for collecting and reading.
- `` plans/2026-12-18-matelasse.md › The app reads lenses from `drafts/lenses/` itself, never from phoropter's lens pages ``
    The app's own, in code: the file is read and parsed here, its references resolved
    through phoropter's lists. Phoropter can drop lenses whenever it likes.
- `plans/2026-12-18-matelasse.md › Panel 1 is the focus lens, always`
    The session on the screen.
- `plans/2026-12-18-marocain.md › A lens's items are arranged by the views that hold them`
    The bucket: what no view of the session holds.
- `plans/2026-12-18-marocain.md › Panel 1 is an outline: one line per item, no buttons, each line opening to the right`
    A session taken in at a glance, "seeing together" (Jeff).
- `plans/2026-12-18-grenadine.md › The questions face lists the open guesses, by plan, and one can start a session`
    A session from a question, so no lens is made before the question it's for.
- `plans/2026-12-18-pique.md`
    A whole plan from one session's lens: twelve guesses gathered from the questions face,
    answered, and the lens let go with "no excess".
- `plans/2026-12-18-tussah.md › A "why?" on items with no note, a lens dropped by a note, and the agent's own signature, in this plan`
    Against: none of it built. The why on every item and the end between sessions are
    habits, not yet the app's; notes Claude writes through the app's API are signed as
    Jeff, the app's author.
- `plans/2026-12-18-matelasse.md › Ending a session from the app`
    "Absence is *really* doing something behind your back": a lens's end is said, never done.
- `plans/2026-12-13-chiffon.md › "+ lens" on every entry and every whole plan, on the local site`
    The builder building: still a direct write, and meant to be.
- `plans/2026-12-18-matelasse.md › "New lens" asks where you're heading, not what it's for`
    A session lens starts with a direction, in the home's question and in "+ new lens".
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
    phoropter has since been told lenses are the app's to keep (#18), notes and all.
- `plans/2026-12-17-cheesecloth.md › Writing into the lens from its page goes, except collecting`
    Against: "+ lens" and the cart still append while notes are waiting, so a lens can
    move under its notes. The notes' hash says so, and a loose note shows first, but
    nothing stops it.
- `server/lensesApi.ts`
    quote: `if ((await sha256Hex(current)) !== body.sha256) {`
    The guard on a whole-lens save, refused when the lens moved: chiffon's, and the one
    that caught the collision.
