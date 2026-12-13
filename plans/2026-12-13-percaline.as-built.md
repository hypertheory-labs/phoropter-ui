---
head: c90f497
---

# Remote sites leave the tab bar: as built

Built as planned: software-center's bookmark is gone from the defaults, and from Jeff's
settings file, where it had been saved. The tests still read software-center's pages, as
fixtures of what phoropter serves. The guess waits on a week of use.

## Chose: Jeff's saved bookmark went too
- where: `server/settings.ts`
- quote: `// No bookmarks by default: the app is for the work here (percaline). One added to the`

**Because (Claude, not asked):** settings are written whole, so the default had been
saved into Jeff's file, and taking it out of the code alone would have left the tab.

## Answered: Nobody reaches for a remote tab
**Answer (Claude):** not tested. The tab has been gone for an hour of one evening.
