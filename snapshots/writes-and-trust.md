---
at: 95fa0b0
---

# What the app writes, and what it trusts

**View (Claude, from the plans and the code, not yet read by Jeff):** in the repository,
the app writes only into `drafts/`, notes, lenses and the focus link, and never a draft,
a plan or git; outside it, only its own settings file. Every write comes from the app's
own page, on loopback, and the ones that answer what someone read are refused when that
moved. No page's markup ever runs: a public site's prose is drawn through an allowlist,
beside the endpoints that write.

Read this when a change adds a write, a new endpoint, a new place the app runs (another
machine, a tailnet, a window onto someone else's server), or a new way prose reaches the
screen. Start with the guard nearest the change. Anything that writes outside `drafts/`,
or takes a write from anywhere but the app's own page, moves this view, and the plan
should say so.

How sure we are: the shape, very; it's been the rule since cambric and every write plan
since followed it (dimity, chiffon, gabardine, corduroy, cheesecloth). The guards are
small and each was tried by hand: a stale draft refused, a stale lens refused (once for
real, Jeff and Claude writing at once), a lens path outside `drafts/lenses/` refused. What
it doesn't settle: nothing tests the guards automatically against a hostile page, and the
weak places are the writes that check less than the rest (see Against).

Evidence wanted: a test that posts to every write endpoint from another origin, and with
paths that climb out of `drafts/`, and sees each refused. Or a plan that needs a write
this view forbids, which would be the moment to retake it, not to make an exception.

What it's for: the facet a mistake would hurt most, written down before it's ever
questioned. It may graduate into a guide, checked on every build, the way software-center's
sign-in guide is.

- `` plans/2026-12-13-cambric.md › The server writes notes and lenses, and only into `drafts/` ``
    The rule, from the first plan that built anything.
- `plans/2026-12-13-dimity.md › Writes only from this app's own page`
- `server/annotate.ts`
    quote: `export function sameOrigin(req: Request): boolean {`
    The guard every write endpoint calls first: the Origin must be the server's own, and
    the host loopback.
- `plans/2026-12-13-dimity.md › A note is refused when the draft moved since the page was read`
- `plans/2026-12-13-dimity.md › What was written is read back from the page, never from the file`
- `plans/2026-12-13-chiffon.md › Lens writes follow the notes' rules`
- `server/lensesApi.ts`
    quote: `const lensFile = /^drafts\/lenses\/[^/]+\.md$/;`
    A lens is a file directly in `drafts/lenses/`, and a path with `..` is refused beside it.
- `plans/2026-12-13-chiffon.md › The server appends the line, finding the entry's title as written`
    Against: "+ lens" appends to the lens as it is now, with no check of what the page
    read. It only adds a line, so nothing is lost, but it's the one lens write with no
    version guard.
- `plans/2026-12-13-corduroy.md › Picking a focus sets the pointer and copies a line, and says so when it can't link`
    The focus is a symlink inside `drafts/lenses/`, pointing only at a lens there.
- `plans/2026-12-17-cheesecloth.md › The lens's page shows its notes in place, and lists show that a lens has notes`
    Against: a lens's notes are read back through the app's own server, not from
    phoropter's page, since phoropter doesn't serve them yet. The one place "read back
    from the page" doesn't hold.
- `plans/2026-12-13-cambric.md › Settings live in a file, not the browser`
- `plans/2026-12-13-dimity.as-built.md › Settings are written only from the app's own page, too`
    The one write outside the repository: `~/.config/phoropter-ui/settings.json`.
- `plans/2026-12-13-cambric.md › Pages pass through the server untouched`
- `server/proxy.ts`
    quote: `export function upstreamUrl(site: Site, path: string): URL | undefined {`
    A page is fetched only from its site's own origin and path.
- `plans/2026-12-13-cambric.as-built.md › Prose goes through an allowlist, never innerHTML`
- `src/app/SafeHtml.tsx`
    quote: `// A page's prose, as React elements. Never innerHTML: a public site's markup would run`
