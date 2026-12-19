---
base: 1ddf976
---

# A view's file is shown beside its title

Small enough for a plan without a draft; the agent says so. Jeff, in views to tend: "I think
these need to have the filename of the view handy. (I wasn't sure which of those was
'what-the-app-is-for.md' haha." A view's title is its claim's short form, and its file is
the name it's talked about by, in chat and in memory.

**Stands on:** grenadine's views face and tabaret's library rows. **Moves:** none.

## Decision: Views to tend shows each view's file under its title
- where: `src/renderers/session.tsx`
- quote: `<p className="ml-12 line-clamp-2 text-xs text-stone-500">{v.sentence}</p>`

**Because (Jeff):** "I wasn't sure which of those was 'what-the-app-is-for.md'". A grey
monospace line, the path in full.

## Decision: The library's view rows name the file in their grey line
- where: `src/app/Library.tsx`
- quote: `` sub: `view · ${text(main, "snapshotView") ?? ""}`, ``

**Because (Claude):** the same question comes up typing `@`; the file there without
`snapshots/`, since every view is in it.
