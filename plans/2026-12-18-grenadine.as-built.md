---
head: d57d6d1
---

# Panel 1's faces: the session, the views to tend, the questions to sort: as built

Built as planned, and tried in headless Chromium. On a probe draft scrolled down 261
pixels, "skip" on its prompt left it at 261. The views face listed the four views, the
lenses view first ("4 since: grenadine, marocain"), each with its sentence under it, and
a line opened the view as panel 2 with the face kept in the address. `space q` switched to
the open questions, tussah's two guesses first under their plan. One opened as panel 2
with its reason and "Start a session from this"; with a direction typed, it made a lens
holding the guess, made it the focus and went back to the session face. The probe draft,
the lens and the focus change were all undone after.

## Chose: The face rides in the address beside the panels, and the panels keep it
- where: `src/renderers/session.tsx`
- quote: `export function faceFrom(search: unknown): Face {`

**Because (Claude, not asked):** opening a panel from the views face, or from the library while
on it, keeps the face, so the trail and a copied link say where you were.

## Chose: How far behind a view is comes from its own page's "since" list, with the plans named
- where: `src/renderers/session.tsx`
- quote: `function ViewsFace() {`

**Because (Claude, not asked):** the view's page lists the entries added since its take that
touch it, as-builts included, so its count can be one more than the home page's. The plan
names are read from those entries' addresses. Last taken first uses the take commits'
dates, as the library does.

## Chose: A session from a guess is named by the guess, its direction typed by you
- where: `src/renderers/session.tsx`
- quote: `function GuessPanel({ site, path }: { site: string; path: string }) {`

**Because (Claude, not asked):** the guess is what the session is about, so it names the
lens (shortened past sixty characters); where to head from it is the person's to say, so
the box starts empty.

## Chose: A page scrolls when you arrive at it, never when it's read again
- where: `src/app/PageView.tsx`
- quote: `if (arrived.current === here) return;`

**Because (Jeff's skip, then Claude):** every answer invalidates the page and reads it again,
and the page took that as an arrival. Now only a new page or a new fragment scrolls.

## Answered: With the views on a face, retakes happen before a view is far behind
**Answer (Claude):** not tested. Every view is behind as this lands, so the first retakes from
the face are the test.

## Answered: Some sessions start from the questions face
**Answer (Claude):** not tested by Jeff. One probe session was started and undone.
