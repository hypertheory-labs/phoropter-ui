# phoropter-ui

A desktop reader for phoropter sites: React in Deno, browsing phoropter's pages as a
hypermedia client (rels and microdata, as the site's `profile/` defines them). It
replaces the TUI in `../phoropter/tui/`. `seed.md` is where it started. This file is
Claude's; Jeff doesn't edit it. Keep it short and true.

## Plans (phoropter)

This repository records its decisions as plans. `phoropter guide` prints the
format. The first plan, "How we work here" (gauze, the oldest in `plans/`), says how we
work. Read both before other work.

- **Plan names** are new words: `ls plans | grep -- -<name>.md` first. Fallbacks
  Jeff leaves unanswered become decisions; convert without asking, and say so.
- **The server:** the agent runs `phoropter` in the background when `phoropter url`
  finds none, and says the port. Jeff is on ssh and forwards it; 4173 and 4174 are
  other repositories' servers, so this one moves past them.
- **As-builts are written when the work lands, not after use** (Jeff, 2026-12-13). A
  guess that needs use is answered `not tested`, saying how much use it has had. Once
  there's been use, the next plan here restates those guesses and answers them, in its
  own as-built.
- **The ground, read by hand** (Jeff, 2026-12-18; to see what helps before anything's built):
  a draft opens with "Stands on" (the views its anchors reach: how far behind, any Against
  near what it touches) and "Moves" (the views whose claims it would change); an as-built
  says what the ground turned out to be, in a "Ground:" paragraph (unanchored code worked
  in, a view the code contradicted, anchors that pointed wrong). For the pair, not a score.
- **An anchor quotes what the decision adds,** not a stable line near it: a quote on code
  that outlives the decision hides its drift (corduroy, shalloon; views-we-could-take lens).
- **`phoropter check` gates a commit by its exit code,** never piped through `tail` or
  `grep` (that hid an unresolved anchor twice: brocade's and lampas's as-builts). A quote
  holding a backtick uses the double-backtick form, with a space inside each end.
- **Claude commits; Jeff pushes.** Commit when work lands, staged by explicit path.
  A commit doing a plan's work ends with `Plan: plans/<file>.md` above the co-author line.
- **Phoropter is a sibling at `../phoropter`.** Its `guide.md`, the site's `profile/`,
  and `tui/` (the reader this replaces: `tui/CLAUDE.md`, `tui/docs/`) are the
  references. What this app needs from phoropter goes to phoropter as an issue.
- **Lenses over landed-plan notes** (phoropter, 2026-12-17): don't build further on notes
  on landed plans; they may go. A lens someone hands you, read and pruned, is the core use.
- **Notes on a lens** (cheesecloth): `drafts/lenses/<name>.notes.md`, the annotating
  agreement's form. One member leaves them, the other dissolves them into the lens (a
  "Drop this." is carried out) and deletes the file. At a session's start, look for any,
  and list the lenses left from earlier sessions: keep going, fold into a view, or let go,
  decided in chat (a lens lives for a session; snapshots/lenses.md). A whole-lens note "Drop
  this lens." from Jeff is carried out then, and said; one from Claude waits for Jeff (fustian).
  It's a courtesy, not a lock: dissolve a lens's notes before editing it. Dissolving is
  where the reader pushes back, answers or lets a note go; a note let go is said, in the
  lens or in chat, never just deleted. "Agreed, do it" lets the note's writer carry it out.
- **Only notes and lenses are written,** in `drafts/`, by the annotating agreement
  (`../phoropter/tui/docs/annotating.md`). Never the draft, never a plan.

## The app (cambric)

- **Running:** `deno task serve` (Vite with the back end inside, 127.0.0.1:4280 or the
  next free port: tell Jeff which to forward), `deno task test`, `deno task check`.
  `deno task build` then `deno task start` serves the built app the same way, but
  first checks for a git repository and a running site, and exits if either is missing
  (boucle). `deno task desktop` builds `phoropter-ui.app` on a Mac.
- **Layout:** `server/` is the one Deno back end (`app.ts` is the handler Vite and
  `main.ts` both mount; pages pass through untouched; settings in
  `~/.config/phoropter-ui/settings.json`). `src/microdata` knows only WHATWG,
  `src/substrate` knows the profile (page kind from the main item's properties, never
  the URL), `src/renderers` draws items, registered by property name (`page:<kind>` for
  a page's own item, `(header)` for provenance); every renderer hands what it doesn't
  draw to the generic one, so nothing is hidden.
- **Writes** (dimity, chiffon): `server/annotate.ts` (notes, by the agreement, ported
  from the TUI in `server/notes.ts`) and `server/lensesApi.ts` (append, read, save
  whole, refused on a stale hash; a lens's notes go through `annotate.ts`, cheesecloth).
  Both check `sameOrigin` and read markdown only for exact titles; the client reads
  results back from phoropter's page, except lenses and their notes, read from the file.
  The page context says what a page takes: `annotate` (draft, or a plan's notes) and
  `collect` (+ lens).
- **Lenses are the app's** (matelasse): read from `drafts/lenses/` (`/api/lenses` `list`,
  `read`, parsed by `parseLens`), never from phoropter's lens pages; a lens's address,
  `lenses/<name>/`, is drawn by the app. Its references are resolved by walking
  phoropter's lists (`src/lens/resolve.ts`), its prose rendered with `marked` into
  `SafeHtml`. The home is the session (`src/renderers/session.tsx`): the focus lens as
  panel 1, panels in `?p=` (the router's JSON list), the explorer as the library. Panel 1
  is an outline of the lens by the views that hold its items (`src/lens/views.ts`,
  marocain), or of the draft when one is up (tussah); every button lives in panel 2. It
  has faces (grenadine, `?face=`): the session, views to tend, open questions.
- **Keys** (brocade): `src/app/keys.tsx` (leader `space`, `ctrl+space` in a text box,
  which-key; a key acts on the `[data-entry-block]` at the top of the screen by clicking its
  `[data-key-action]` button) and `src/app/Explorer.tsx`. A new action gets a
  `data-key-action` and a binding. In the session, `h`/`l` move between panels, `enter`
  goes in, `backspace` closes one (marocain); holding shift looks at what a link names
  until it's let go, never in a text box (tussah); keys with no leader are the `motions` table. `esc` in a text box leaves it; it never cancels.
- **Enhance** (moquette): `src/app/zoom.tsx`, an overlay over the page, kept in the
  address (`zf`, `zc`, `zl`, `ze`), reading a file at a commit through `server/code.ts`
  (read-only, local site only; another site's goes to its forge). Past the line: the
  app's reading of git, nobody's claim. Its cart lives in memory until it's a lens.
- **Prose goes through `SafeHtml`**, an allowlist, never `innerHTML`: a public site's
  markup would otherwise run beside the endpoints that write `drafts/`.
- **Fixtures** in `testdata/` are served pages saved with curl (software-center from
  :4173, phoropter from :4174, a draft from this repository). Save fresh ones when the
  profile changes.
- **Looking at it:** Playwright's headless Chromium is in `~/.cache/ms-playwright/`
  (`chromium_headless_shell-1208`); `--screenshot` works directly, and
  `playwright-core@1.58` from npm drives it.
