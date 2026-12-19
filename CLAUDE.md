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
- **At a day's end, "did we answer any questions?"** (Jeff, 2026-12-18): look at the open
  guesses; the ones use has settled are restated in a plan whose as-built answers them
  (pique, moreen). Answers are proposed for Jeff to push back on; thin use says so.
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
  agreement's form. How lenses are kept, answered and ended, and what an agent does at a
  session's start, is `guides/using-phoropter-ui.md` (cretonne): follow it here as any
  agent would. What's this repository's own: dissolving is where the reader pushes back,
  answers or lets a note go; a note let go is said, in the lens or in chat, never just
  deleted; "Agreed, do it" lets the note's writer carry it out.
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
  panel 1, panel 2 beside it, two half-width columns (tiretaine; `?p=` is the router's JSON list, its last shown), the library (`src/app/Library.tsx`, tabaret). Panel 1
  is an outline of the lens by the views that hold its items (`src/lens/views.ts`,
  marocain); every button lives in panel 2. What's weighed, not shaped, is raised in one
  sheet over an inert ground (organza): the library (a palette), enhance,
  links followed out of panel 2, its trail in `?r=`. It has faces (grenadine, `?face=`):
  the session, views to tend, open questions; with a draft up, the home is the draft (drugget).
- **Keys** (brocade): `src/app/keys.tsx` (leader `space`, `ctrl+space` in a text box,
  which-key; a key acts on the `[data-entry-block]` at the top of the screen by clicking its
  `[data-key-action]` button; the cursor is the browser's focus, so Tab goes on from it, faille) and `src/app/Library.tsx`. A new action gets a
  `data-key-action` and a binding. In the session, `h`/`l` move between panels, `enter`
  goes in, `backspace` closes one (marocain), `esc` steps back out of the sheet (organza); holding shift looks at what a link names
  until it's let go, never in a text box (tussah); with no link, the stop itself, wide, and `P` pins a look, which is weighing (zibeline); `enter` on a lens's paragraph opens it with reply and drop, and on its heading the lens as a whole, its acts and metadata, never a copy of panel 1 (osnaburg); the modes (Normal, Insert, Weighing, Looking) and the work (session, tending, sorting, exploring) are named on the mode line, and each place's keys are `modeKeys` in `src/app/modes.tsx`, which the line and which-key list (sarcenet). One key per act (wadmal): bare keys open, look and add (`enter`, shift, `z`, `a`); `space` and a number presses the stop's nth button, which-key listing them; taking away and ending is never one key. `esc` in a text box leaves it; it never cancels.
- **Enhance** (moquette): `src/app/zoom.tsx`, an overlay over the page, kept in the
  address (`zf`, `zc`, `zl`, `ze`), reading a file at a commit through `server/code.ts`
  (read-only, local site only; another site's goes to its forge). Past the line: the
  app's reading of git, nobody's claim. Its cart lives in memory until it's a lens. A view's
  file (`snapshots/*.md`) opens as its takes instead (linsey, `src/app/viewHistory.tsx`): the
  stops are phoropter's earlier takes, each compared with the one before.
- **Prose goes through `SafeHtml`**, an allowlist, never `innerHTML`: a public site's
  markup would otherwise run beside the endpoints that write `drafts/`.
- **Icons** (lockram): `<Icon name>` (`src/app/Icon.tsx`) draws `src/icons/<name>.svg` as a
  CSS mask, in the text's colour; a file is named for what it means, and a name with no
  file draws a loud magenta square on purpose. Beside words, never in their place. The
  set's licence (NoviAir, CC BY 4.0) is `src/icons/LICENSE.md`. Enhance flips the scales
  back inside itself, so it follows the theme.
- **Fixtures** in `testdata/` are served pages saved with curl (software-center from
  :4173, phoropter from :4174, a draft from this repository). Save fresh ones when the
  profile changes.
- **Looking at it:** Playwright's headless Chromium is in `~/.cache/ms-playwright/`
  (`chromium_headless_shell-1208`); `--screenshot` works directly, and
  `playwright-core@1.58` from npm drives it.
