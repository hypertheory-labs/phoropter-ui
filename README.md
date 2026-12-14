# phoropter-ui

A workbench for a phoropter repository. It reads phoropter's own site
as a hypermedia client and adds what the pair works with: annotating the draft, notes on
landed plans, lenses and the one focus, an explorer, and vim-like keys. It replaces the
TUI in `../phoropter/tui/`.

It works in one repository at a time. The only things it writes are notes and lenses,
and only into that repository's `drafts/`.

## What you need

- [Deno](https://deno.com) 2.9 or later (`brew install deno` works).
- `phoropter` on your PATH, and a repository that uses it.

## Running it on a laptop

```sh
git clone <this repository> phoropter-ui
cd phoropter-ui
deno install

# In the repository you're working in, start phoropter's site if it isn't running.
# `phoropter url` prints its address when it is.
(cd ~/projects/some-repo && phoropter &)

# Then point the app at that repository.
PHOROPTER_UI_REPO=~/projects/some-repo deno task serve
```

Open the address it prints. That's `http://127.0.0.1:4280/`, or the next free port if
4280 is taken. Without `PHOROPTER_UI_REPO` the app reads the repository it's run from,
which is phoropter-ui itself.

The app asks `phoropter url` where the site is, and asks again if the site stops
answering. A restarted phoropter on a new port is found without restarting the app.

To serve the built app instead of Vite's dev server:

```sh
deno task build
PHOROPTER_UI_REPO=~/projects/some-repo deno task start
```

The other tasks are `deno task test` and `deno task check`.

Settings are stored in `~/.config/phoropter-ui/settings.json` (or under
`$XDG_CONFIG_HOME`): theme, renderer choices, bookmarks and your name for notes.

### Over ssh

The server listens on loopback only, and writes are refused unless the request
comes from the app's own origin. Forward the port rather than exposing it:

```sh
ssh -L 4280:127.0.0.1:4280 you@host
```

## Keys

Press `space` for the leader key; `ctrl+space` does the same inside a text box. A
which-key popup lists what follows if you pause. `j`/`k` move between entries, and the
leader's keys act on the outlined one. `space e` opens the explorer: `/` filters,
`enter` opens, `i` inserts a reference into the note you're writing, `a` adds it to the
open lens, and `y` copies it. `esc` in a text box leaves it and keeps what you typed.

## As a desktop app

Deno can package the built app as a desktop app with a webview window:

```sh
deno task build
deno desktop -A --include dist -o phoropter-ui server/main.ts
```

That builds today with no changes to the app (about 83 MB on Linux). `deno compile` with
the same flags builds a single binary that serves the app in your browser. On Linux the
window needs WebKitGTK (`libwebkit2gtk-4.1`).

It isn't yet a double-clickable app. These are the known gaps, and they're a plan's work:

- **Which repository.** A double-clicked app starts in `/`, not in a repository, so it
  needs `PHOROPTER_UI_REPO` or a way to choose one.
- **Finding `phoropter`.** Apps opened from Finder or a desktop launcher don't get your
  shell's PATH, so `phoropter` may not be found.
- **Starting phoropter's site.** With no terminal, nothing starts `phoropter` if it
  isn't already running.
- **Unsigned.** On macOS, open it the first time with right-click → Open.
- **The theme flickers.** The packaged app serves on a random port, and the saved
  light/dark hint is kept per address, so it's lost between launches.

## How it's built

Vite, React, TypeScript, TanStack Router and Query, and Tailwind, with one Deno back end
under `server/`. `CLAUDE.md` describes the layout. The decisions behind the app are
phoropter plans in `plans/`, which the app itself browses.
