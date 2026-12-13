---
base: 36203b9
revisits: plans/2026-12-13-cambric.md
---

# The app is for the work here, so remote sites leave the tab bar

Cambric made every site a tab: the repository at hand, and public sites like
software-center's on GitHub Pages as read-only bookmarks, from the seed ("it is possible
the app will be run when not in a phoropter directory to browse public phoropter
sites"). What moved is the view of what the app is for. Jeff, the same evening: the app
is "the place you come to work on something together", and of the remote tab, "I'm not
doing work *there*". The published site is already a good reader for finding out, and
its address is stable and fetchable, so a remote tab mirrors a browser for a repository
nobody here works in. The question of what the app is for is still open, in
`drafts/lenses/what-is-the-app-for.md`; this plan takes only the part that's clear.

## Decision: The tab bar holds the repository at hand, and no bookmarks by default
- where: `plans/2026-12-13-cambric.md › A site is a tab, and only the one in the working directory can be written to`
- where: `server/settings.ts`
- quote: `url: "https://hypertheory-labs.github.io/software-center/",`

**Because (Jeff, then Claude):** software-center's bookmark was the default, and goes. A
bookmark added to the settings file by hand still shows as a tab, since the code that
reads one is a few lines and costs nothing, but nothing in the app adds or offers one.

## Decision: The proxy stays as it is
- where: `server/proxy.ts`
- quote: `export async function passThrough(site: Site, path: string, search: string): Promise<Response> {`

**Because (Claude, not asked):** it serves the local site the same way, so it's not
remote-only. And Jeff's one remaining use for another site's pages, "annotate other
sites' stuff by bringing it into a lens here", would need them read here: a lens line
that's a published address, fetched through the proxy and shown in the lens. That's a
question in the magnet, not this plan.

## Decline: A research mode, for reading other sites in the app
**Because (Jeff and Claude):** the browser already does it, and pasting the agent a
published address works. Research that feeds the work here looks like a lens holding
another repository's entries, which lens lines can't name yet.

## Guess: Nobody reaches for a remote tab
**Disproved if:** within a week, Jeff wants another site's page beside the work here
often enough that switching to the browser gets in the way.
