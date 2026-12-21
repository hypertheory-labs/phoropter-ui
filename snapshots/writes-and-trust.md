---
at: eb96a10
---

# The app writes only its own material, and reads git without changing it

**View (Claude, from the plans and the code; retaken after the read endpoints and the guards test, under the view of what the app is for, after matelasse, after a day of panels to fustian, and after lisse to tabaret; retaken 2026-12-21 by Claude at Jeff's ask, as this repository's last take before the app goes home to phoropter (#2), after lockram and linsey, and with what reading #2 showed; not yet read by Jeff):**
in the repository, the app writes only into `drafts/`, notes, lenses and the focus link,
and never a draft, a plan or git; outside it, only its own settings file. It deletes no
lens: a lens is asked to go with a note, and goes by hand, between sessions. Past
phoropter's pages it reads the repository itself in two ways, for the local site only:
git, without changing it (a file at a commit, commits' dates, the tracked files), and
its own `drafts/lenses/`, the lenses and the notes beside them. Every write and every direct read comes from the app's own
page, on loopback; the writes that answer what someone read are refused when that moved.
No page's markup ever runs: a public site's prose is drawn through an allowlist, beside
the endpoints that write. And the record is served from another origin: phoropter's own
pages render a plan's raw HTML, and only the second port keeps it from running as the
app. That guard was never written down until the move into one origin would have
removed it.

Read this when a change adds a write, a read past phoropter's pages, a new endpoint, a
new place the app runs (another machine, a tailnet, a window onto someone else's
server), or a new way prose reaches the screen. Start with the guard nearest the change.
Anything that writes outside `drafts/`, or takes a request from anywhere but the app's
own page, moves this view, and the plan should say so.

How sure we are: the shape, very; it's been the rule since cambric and every write plan
since followed it. The guards are tested now: a test posts to every endpoint from
another origin, with no origin and from a host that isn't loopback, and with paths and
flags that climb out of where they belong, and sees each refused, with a fair request as
the control. Matelasse, the panels plan, kept its reads to exact paths: the lens list
reads only `drafts/lenses/`, only files a lens's name fits, and a reference brought into
a lens is only checked to be a file in the repository, outside `drafts/` and `.git/`;
the guards test tries both. A day of panels added no endpoint: asking why, asking to drop
a lens and bringing a thing into the session from a look all go through the notes and
lens writes already guarded, and the lens list reads the notes beside each lens only by
the lens's own name. Lisse took a write away (a landed plan's notes), and the plans since
added none: "fallback's good" writes the agreement's `**Skipped.**` through the draft's
note write (organza); a view's evidence opens its code at HEAD through the same guarded
read (crepon); `enter` on a lens sets the focus through the same focus write (tabaret).
Lockram and linsey added none: the icons are files built in, and a view's takes are
phoropter's list, read through the same guarded read as any file at a commit. What it
doesn't settle: who a write says wrote it (see Against), and what replaces the second
origin when the app and the record share one.

Evidence wanted: a plan that needs a write this view forbids, which would be the moment
to retake it, not to make an exception. Or a read that wants more than an exact path.

What it's for: the facet a mistake would hurt most, written down before it's ever
questioned, and the one the port into phoropter (#2) has to carry whole: the redo plan
for it should say what stands in for the second origin (a policy that no script runs on
the record's pages, raw HTML dropped from them, or a token only the app's page holds). It may graduate into a guide, checked on every build, the way
software-center's sign-in guide is.

- `` plans/2026-12-13-cambric.md › The server writes notes and lenses, and only into `drafts/` ``
    The rule, from the first plan that built anything.
- `snapshots/what-the-app-is-for.md`
    Why the rule fits: the workshop writes only its own material, never the record.
- `plans/2026-12-13-dimity.md › Writes only from this app's own page`
    "The app's own page" is checked by the request's origin; it holds because the
    record is another origin. Against, once they share one.
- `plans/2026-12-18-fustian.md › Dropping a lens is a note on the whole lens, carried out between sessions`
    Why the app deletes no lens: asking is a note, and the going is said and done by hand,
    "never mid-session".
- `plans/2026-12-13-dimity.md › The author comes from settings, and starts as the TUI's`
    Against: every note the app writes is signed by the person in its settings, whoever
    sent it. Claude's notes through the app's API went out as Jeff's (2026-12-18), caught
    and corrected by hand. Who signs what Claude writes waits on a conversation Jeff wants
    first: what Claude would gain by knowing which decisions were whose.
- `server/annotate.ts`
    quote: `export function sameOrigin(req: Request): boolean {`
    The guard every endpoint calls first: the Origin must be the server's own, and the
    host loopback.
    Against, once the app and the record share an origin: phoropter renders raw HTML
    (`html.WithUnsafe()`), so a script in a plan would pass this check.
- `server/guards_test.ts`
    quote: `every endpoint refuses another origin, no origin, and a host that isn't loopback`
    The evidence the last take wanted, written for sendal.
- `plans/2026-12-13-dimity.md › A note is refused when the draft moved since the page was read`
- `plans/2026-12-13-dimity.md › What was written is read back from the page, never from the file`
    Against: not for lenses. They're the app's own (matelasse) and read from their files,
    as their notes are (cheesecloth, below). It holds for the draft and plans' notes.
- `` plans/2026-12-18-matelasse.md › The app reads lenses from `drafts/lenses/` itself, never from phoropter's lens pages ``
    The read the last take wanted kept to exact paths, and it was.
- `server/lensesApi.ts`
    quote: `async function plainReference(root: string, ref: string): Promise<string> {`
    A view or a file brought into a lens: a path in the repository, never in `drafts/`
    or `.git/`, checked only to be a file.
- `plans/2026-12-18-lisse.md › "+ matters now" goes, and the app stops writing a landed plan's notes`
    The notes it writes now are the draft's and a lens's; a landed plan takes none, as
    phoropter reads none (barathea).
- `plans/2026-12-18-organza.md › "fallback's good" replaces "skip", and the outline shows the question was attended to`
    A new button, the same write: the agreement's word, through the draft's notes.
- `plans/2026-12-13-chiffon.md › Lens writes follow the notes' rules`
- `server/lensesApi.ts`
    quote: `const lensFile = /^drafts\/lenses\/[^/]+\.md$/;`
    A lens is a file directly in `drafts/lenses/`, and a path with `..` is refused beside it.
- `plans/2026-12-13-chiffon.md › The server appends the line, finding the entry's title as written`
    Against: "+ lens" and the cart append to the lens as it is now, with no check of what
    the page read. They only add lines, so nothing is lost, but they're the lens writes
    with no version guard.
- `plans/2026-12-13-corduroy.md › Picking a focus sets the pointer and copies a line, and says so when it can't link`
    The focus is a symlink inside `drafts/lenses/`, pointing only at a lens there.
- `plans/2026-12-17-cheesecloth.md › The lens's page shows its notes in place, and lists show that a lens has notes`
    Against: a lens's notes are read back through the app's own server, from the file,
    since phoropter doesn't serve them.
- `plans/2026-12-17-moquette.md › The app's server reads the file from git, for the local site only`
    The first read past phoropter's pages: `git show`, a path and a commit, both checked.
- `server/code.ts`
    quote: `export const safeCommit = (c: string) => /^[0-9a-f]{4,40}$/.test(c);`
    A commit is hex, never a flag or a range.
- `plans/2026-12-17-bourette.md › Each stop has its date, and its commit's subject on hover`
    The second: `git log` for commits named by hash.
- `plans/2026-12-17-sendal.md › The app's server lists the files, for the local site only`
    The third: `git ls-files`, names only.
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
