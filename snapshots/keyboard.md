---
at: b7c3e98
---

# Bare keys move, the leader acts, and `enter` does what the place is for

**View (Claude, from the plans, the code and a headless pass with Tab, at Jeff's ask: "a place (view) where we can evaluate [whether] there is a real 'method to our madness' here"; not yet read by Jeff):**
the keyboard is vim's and Niri's, Jeff's hands first. Outside a text box a bare key moves
you: `j`/`k` from stop to stop in the current panel, `h`/`l` between panels, `ctrl+d`/`ctrl+u`
half a screen, `enter` in, `backspace` and `esc` back out. An act on what you're on (note,
bring in, enhance, drop, copy) or a trip somewhere (the library, a face, the draft) waits
behind the leader, `space`, and which-key says what follows, so nothing has to be
remembered and no chord the browser or the system owns is taken. A key presses a button
that's on the screen, the one belonging to the stop under the cursor, so the mouse and the
keys reach the same things. `enter` is the one key whose meaning moves: it does what the
place you're on is listed for (opens a row, weighs a result, enhances code, focuses a lens),
and the place's hint has to say which. Places that are lists with nothing typed (the
library, the sheet) give bare letters to their own acts. Tab and assistive technology
were never designed for: our accessibility is poor right now.

Read this when a key feels wrong, before deciding whether to adapt to it or change it.
Or when about to add a key, or to say "but let's make an exception here" (Jeff). Ask, in
order: is it a motion, or an act? Is there a button on the screen it presses, owned by the
stop it's on? Does which-key or the place's hint say what it does here? Would it take a
chord the browser, the system or a text box already uses? A key that fails one of these is
probably the key's fault. A key that passes all four and still causes friction points at
the view: retake it.

How sure we are: the motions and the leader, fairly. Six days of daily use, by one person
whose hands already know vim and Niri, and the same rules have held through every plan:
brocade's leader, shantung's cursor, marocain's panels, crepon's stops. `enter`, barely.
It has meant six things in six plans, and Jeff said of it "something feels a little off"
(marocain), never named. Tabaret felt like an exception to Jeff, but under this view it's
the rule: a list of lenses is there to pick a focus from. Tab, ARIA and screen readers:
nothing designed, and the headless pass found the gaps below. A day's use can't tell us
whether the rules work for anyone who doesn't already think in vim.

Evidence wanted: a key Jeff reaches for that does something this view didn't predict. A
day of use by someone who doesn't use vim. A pass made with Tab alone, and one with a
screen reader, each saying what it couldn't reach. Rebinding from a settings file, which
would show whether the `motions` table is really the source.

What it's for: a test for new keys, and for friction with old ones. It may graduate into
the guide's keys section as that section's reasons. When accessibility work starts, an
accessibility view splits off from this one ("Our accessibility is poor right now",
phoropter's own example of a view that judges the present), and this one cites it.

- `snapshots/seeing-code.md`
    Most of what the keys reach: code from a decision and back, a stop at a time.
- `plans/2026-12-13-brocade.md › Normal mode on the page, insert mode in a text box`
    The mode, with no mode name on the screen: the cursor in a box says it.
- `` plans/2026-12-13-brocade.md › `esc` in a text box leaves it, and keeps what's typed ``
    `esc` never cancels: it gets you out of the box and back to the keys.
- `` plans/2026-12-13-brocade.md › `space` is the leader, and which-key shows what follows ``
    Acts live behind the leader, and which-key shows them, so there's no help page.
- `plans/2026-12-13-brocade.md › A chord for each action`
    Declined: "the browser and the OS already own most of them, and a chord can't be
    discovered by pressing anything."
- `` plans/2026-12-13-brocade.md › `ctrl+space` is the leader inside a text box ``
    The one chord the app takes, so acts still reach the page from inside a note.
- `plans/2026-12-13-brocade.as-built.md › A key acts by clicking the entry's own button`
    Keys and the mouse reach the same things: every act is a button, with a
    `data-key-action`.
- `plans/2026-12-18-pique.md › With a leader and which-key, keys get found without a help page`
    Held: nobody asked for a help page. The one miss was a key that didn't exist yet
    (ctrl+h), which became `h`.
- `` plans/2026-12-13-shantung.md › `j` and `k` move between the page's entries ``
    Against, and moved: brocade declined `j`/`k` for the agent's own reason, and use
    disproved that the same evening. The first exception made, and it became the rule.
- `plans/2026-12-13-shantung.md › The outlined entry is what keys act on`
    A key's target is chosen, not guessed.
- `plans/2026-12-18-marocain.md › Keys move between panels Niri's way, and one table lists them`
    `h`/`l`, `enter` in, `backspace` out. "Let's go with your/niri's keys" (Jeff).
- `plans/2026-12-18-marocain.as-built.md › The keys with no leader are a table the which-key popup lists`
    Against: the table only lists the keys. The handlers match keys in code, across
    `keys.tsx`, `session.tsx` (the sheet's `a`, the held look, `shift+a`), `zoom.tsx` and
    the library, so a settings file couldn't rebind them yet.
- `` plans/2026-12-18-marocain.as-built.md › `enter` goes in by the first of three ways the block offers ``
    `enter`'s first meanings: open to the right, else enhance, else follow the link.
    "Something feels a little off" (Jeff).
- `` plans/2026-12-18-bayadere.as-built.md › `enter` on a view unfolds it; `o` opens any row to the right ``
    `enter` as unfold, out of a session; `o` is looking.
- `` plans/2026-12-18-organza.md › In a session, `enter` on a library row weighs it, and `esc` steps back to the palette ``
    `enter` as weigh, in a session; `esc` steps back out of everything weighed.
- `` plans/2026-12-19-tabaret.md › `enter` on a lens makes it the focus; `o` opens it to look at ``
    `enter` as focus. It answered bayadere's Decline in Jeff's words, and the hints say
    which `enter` this is.
- `` plans/2026-12-18-crepon.md › In a lens item's panel, each anchor is a stop, and `enter` enhances its code ``
    Stops go wherever the keyboard needs to reach: "I can't j/k keyboard to it the way it
    is" (Jeff).
- `` plans/2026-12-18-crepon.md › `enter` acts on the stop it's on, never on a stop inside it ``
    A stop owns its own buttons.
- `src/app/keys.tsx`
    quote: `function zoomAfter(block: HTMLElement): HTMLElement | undefined {`
    Against: crepon's ownership rule left a decision with nothing for `space z` to press,
    and no plan caught it. Jeff found it the next morning, and it was fixed without a plan
    (5b1c83d). When one rule changes which stop owns a button, every key that presses one
    can lose its target.
- `` plans/2026-12-18-crepon.md › `ctrl+d` / `ctrl+u` scroll half a screen, in the current panel or the sheet ``
    The second chord the app takes: vim's, and a motion, listed in the table.
- `plans/2026-12-18-tussah.md › Holding shift looks at what a link names, and letting go puts it away`
    A look that isn't a move and leaves no trace. Against: no button does it, so the
    mouse can't reach it except with shift held over a link.
- `` plans/2026-12-18-organza.md › `a` brings in whatever the sheet shows ``
    A bare letter for an act, in a place that's a list with nothing typed, as the library's
    `i`, `a`, `o`, `f` and `y` are.
- `` plans/2026-12-18-moire.as-built.md › A cursor left on an entry keeps deciding what `a` brings in ``
    Against: what `a` brings in depends on a cursor you may have left behind, and the hint
    has to say so.
- `` plans/2026-12-17-shalloon.md › Keys: `space n` notes the item under the cursor, `space x` drops it ``
    Acts on a stop, behind the leader.
- `src/app/keys.tsx`
    quote: `if (bare && panels.current && e.key === "Enter" && cursor?.isConnected) {`
    Against: Tab and the `j`/`k` cursor are two cursors that don't know about each other. In
    a headless pass, with the cursor on one item and Tab on a button in another, `enter`
    acted on the cursor's item, never the focused button. Tab starts in the top bar, eleven
    presses before panel 1, and never moves the cursor.
- `src/app/Library.tsx`
    quote: `tabIndex={-1}`
    Against: in the library, Tab goes back and forth between the filter and the frame,
    and never reaches a row. The whole app carries two ARIA attributes.
