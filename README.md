# phoropter-ui

A workshop for a phoropter repository. Phoropter's site is the record, read here as a
hypermedia client; this app is where the record gets made. Its home is the session: the
focus lens, with the draft leading it when one is up, the views it meets, and panels to
the right for digging in. Everything else is the library (`space e`). It reads and writes
its lenses itself, in `drafts/lenses/`, and adds annotating the draft, notes on landed
plans, and vim-like keys. It replaces the TUI in `../phoropter/tui/`.

It works in one repository at a time. The only things it writes are notes and lenses,
and only into that repository's `drafts/`.

## What you need

- [Deno](https://deno.com) 2.9 or later (`brew install deno` works).
- `phoropter` on your PATH, and a repository that uses it.

## Running it on a laptop

In the repository you're working in, with phoropter's site running there:

```sh
cd ~/projects/phoropter-ui && deno install && deno task build   # once, and after pulling
cd ~/projects/your-repository
deno run -A ~/projects/phoropter-ui/server/main.ts               # 127.0.0.1:4280, or the next free port
```

A shell alias makes that one word anywhere. `guides/using-phoropter-ui.md` is how to use
it, for a person or an agent. To work on the app itself:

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

Open the address it prints. In a subdirectory, the app still uses the repository's top. That's `http://127.0.0.1:4280/`, or the next free port if
4280 is taken. Without `PHOROPTER_UI_REPO` the app reads the repository it's run from,
which is phoropter-ui itself.

The app asks `phoropter url` where the site is, and asks again if the site stops
answering. A restarted phoropter on a new port is found without restarting the app.

To serve the built app instead of Vite's dev server:

```sh
deno task build
PHOROPTER_UI_REPO=~/projects/some-repo deno task start
```

The built app checks before it serves. If there's no git repository, or no phoropter
site running for it, it says why and exits. If phoropter is running but `phoropter url`
can't find it, give its address as an argument: `deno task start http://localhost:4175/`.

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
leader's keys act on the outlined one. `space r` or `cmd+R` refreshes the page, as does
the ↻ button. `space e` opens the library: `/` filters, `enter` opens (a panel in the
session, when there is one), `i` inserts a reference into the note you're writing, `a`
brings it into the open lens or the session's, `f` makes a lens the focus, and `y`
copies it. `esc` in a text box leaves it and keeps what you typed.

## As a desktop app

On a Mac, with Deno 2.9 or later:

```sh
deno task desktop
```

That builds `phoropter-ui.app`, with `dist/` inside. Start it from a terminal, in the
repository you're working in, with phoropter already running there:

```sh
cd ~/projects/some-repo
~/projects/phoropter-ui/phoropter-ui.app/Contents/MacOS/*   # the one binary in the bundle
```

Run the binary inside the bundle rather than using `open`: that way it gets your
directory, your PATH and any argument. As with `deno task start`, it exits with the reason
if there's no repository or no site, and it takes phoropter's address as an argument.
It's unsigned, so macOS may ask the first time. On Linux the window needs WebKitGTK
(`libwebkit2gtk-4.1`).

It doesn't yet start from a double-click. Choosing a repository and starting phoropter
from the app were declined for now (`plans/2026-12-14-boucle.md`).

## How it's built

Vite, React, TypeScript, TanStack Router and Query, and Tailwind, with one Deno back end
under `server/`. `CLAUDE.md` describes the layout. The decisions behind the app are
phoropter plans in `plans/`, which the app itself browses.
