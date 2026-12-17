---
head: 8c2d4c9
---

# A view's page leads with the view: as built

Built as planned, and looked at in headless Chromium on both views here and on
software-center's auth view, opened through a throwaway copy of the app with its own
settings (a bookmark to software-center), since this one has no remote tabs. The auth view
showed what the page is for: one decision whose lines were removed in 6ccfaa9, six files
whose lines were replaced, marked amber; two code pieces "no plan explains"; one Against.
On the lenses view, drift showed too, on tattersall's and cheesecloth's anchors, since the
code moved after them. Shalloon's removed writes still don't, because its quotes are on
code that survived.

## Changed: "+ lens" isn't on a view's entries yet
- where: `src/renderers/views.tsx`
- quote: `{where && <CopyAction fixed={where} label="copy" />}`

**Because (Claude, not asked):** the lens picker appends from the plan whose page you're on,
and a view's entries come from many plans. Each entry has "copy", with its reference as
the view wrote it, and its title links to the entry, where "+ lens" is. Giving the picker
a plan per entry is small, when a view's page is where Jeff reaches for it.

## Chose: What phoropter writes beside a link is read as text, as the profile says
- where: `src/renderers/views.tsx`
- quote: `function beside(el: Element): string {`

**Because (Claude, not asked):** a `reaches` link's "where it is now" ("line 29", "its lines
were removed, in 6ccfaa9") is text beside the link, not a property: the profile says "as
text beside it". The page reads the `meta` span after the link, and marks it amber when it
says the lines moved or went.

## Chose: The chip replaces "not yet read by" in the source, and the commit is short
**Because (Claude, not asked):** the first look showed the phrase twice, in the source and
the chip beside it, and `at` as forty characters.

## Chose: The old renderer stays a choice, and what the view leaves undrawn folds away
- where: `src/renderers/views.tsx`
- quote: `register("page:snapshot", { id: "snapshot", label: "every property, with copy", component: SnapshotPage });`

**Because (Jeff):** "Don't get too overly attached to anything." Flannel's page is one menu
away. Anything on the page this renderer doesn't draw goes to the generic one, folded at
the foot (cambric).

## Answered: From a view's page, the decision nearest a problem is found without opening the plans
**Answer (Claude):** not tested. Built minutes before this as-built, and Jeff hasn't read
a view through it yet.
