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
- **Claude commits; Jeff pushes.** Commit when work lands, staged by explicit path.
  A commit doing a plan's work ends with `Plan: plans/<file>.md` above the co-author line.
- **Phoropter is a sibling at `../phoropter`.** Its `guide.md`, the site's `profile/`,
  and `tui/` (the reader this replaces: `tui/CLAUDE.md`, `tui/docs/`) are the
  references. What this app needs from phoropter goes to phoropter as an issue.
- **Only notes and lenses are written,** in `drafts/`, by the annotating agreement
  (`../phoropter/tui/docs/annotating.md`). Never the draft, never a plan.
