import { assertEquals, assertThrows } from "jsr:@std/assert@^1";
import {
  appendTo,
  dropItem,
  dropParagraph,
  insertItem,
  itemLines,
  lensSlug,
  newLens,
  noteOn,
  proseBlocks,
  reference,
  replyAfter,
  replyTo,
  restoreItem,
  span,
} from "./lenses.ts";

Deno.test("an item goes after the last item and its notes, never below the closing", () => {
  const cases: [string, string][] = [
    ["# L\n\n", "# L\n\n- new\n"],
    ["# L\n\nIntro.", "# L\n\nIntro.\n\n- new\n"],
    ["# L\n\n- a\n  note\n\n  more\n\nClosing.\n", "# L\n\n- a\n  note\n\n  more\n- new\n\nClosing.\n"],
    ["# L\n\n- a\n- b\n", "# L\n\n- a\n- b\n- new\n"],
  ];
  for (const [input, want] of cases) assertEquals(insertItem(input, "- new"), want, input);
});

Deno.test("a lens's file name comes from its name", () => {
  assertEquals(lensSlug("  What if we dropped TanStack Router?  "), "what-if-we-dropped-tanstack-router");
  assertEquals(lensSlug("../../etc"), "etc");
  assertEquals(lensSlug("!!!"), "");
});

Deno.test("a reference names the entry's title as written", () => {
  const plan = "# P\n\n## Decision: Pages pass through `untouched`\n\n## Guess: Plain one\n";
  assertEquals(
    reference("plans/2026-12-13-p.md", plan, { kind: "Decision", title: "Pages pass through untouched" }),
    "plans/2026-12-13-p.md › Pages pass through `untouched`",
  );
  assertEquals(reference("plans/2026-12-13-p.md", plan), "plans/2026-12-13-p.md");
  assertThrows(() => reference("plans/x.md", plan, { kind: "Decline", title: "Plain one" }));
});

Deno.test("a reference with a backtick gets double backticks, and isn't added twice", () => {
  const ref = "plans/x.md › Into `drafts/`";
  assertEquals(span(ref), "`` plans/x.md › Into `drafts/` ``");
  const once = appendTo(newLens("Auth", "d2484b674e3f"), ref)!;
  assertEquals(once, "---\nrepository: d2484b6\n---\n\n# Auth\n\n- `` plans/x.md › Into `drafts/` ``\n");
  assertEquals(appendTo(once, ref), undefined);
});

// shalloon: one item at a time.
const handed = `# What switching would affect

Why these.

- \`plans/a.md › One\`
  the agent's note
- \`\` plans/b.md › Two \`x\` \`\`
- \`plans/a.md › One\`

Closing words.
`;

Deno.test("an item is found by its reference, and which one it is", () => {
  assertEquals(itemLines(handed, "plans/a.md › One"), [4, 6]);
  assertEquals(itemLines(handed, "plans/b.md › Two `x`"), [6, 7]);
  assertEquals(itemLines(handed, "plans/a.md › One", 1), [7, 8]);
  assertEquals(itemLines(handed, "plans/a.md › One", 2), undefined);
});

Deno.test("a note goes under the item's lines, signed", () => {
  const next = noteOn(handed, "plans/a.md › One", 0, "not this one\nit's old", "Jeff")!;
  assertEquals(next.split("\n").slice(4, 8), [
    "- `plans/a.md › One`",
    "  the agent's note",
    "",
    "  not this one",
  ]);
  assertEquals(next.split("\n")[8], "  it's old (Jeff)");
  // An item with nothing under it gets its note right below.
  assertEquals(noteOn(handed, "plans/b.md › Two `x`", 0, "yes", "Jeff")!.split("\n").slice(6, 8), [
    "- `` plans/b.md › Two `x` ``",
    "  yes (Jeff)",
  ]);
});

Deno.test("a dropped item comes back where it was", () => {
  const d = dropItem(handed, "plans/a.md › One", 0)!;
  assertEquals(d.removed, "- `plans/a.md › One`\n  the agent's note");
  assertEquals(d.text.includes("the agent's note"), false);
  assertEquals(restoreItem(d.text, d.removed, d.at), handed);
});

Deno.test("a reply lands at the end, as closing prose", () => {
  assertEquals(replyTo(handed, "mostly right\n", "Jeff", "2026-12-17").endsWith(
    "Closing words.\n\nReply (Jeff, 2026-12-17): mostly right\n",
  ), true);
});

// tattersall: paragraphs, by counting.
const prose = `---
repository: 52f3fb6
---

# A lens

Why these.

Noticed: \`code\` and *more*.

- \`plans/a.md › One\`
  a note

  more note
- \`plans/b.md\`

Turned: one.

Tried: two
on two lines.
`;

Deno.test("prose is counted in the intro and the closing, around the items", () => {
  assertEquals(proseBlocks(prose).map((b) => [b.section, b.start, b.end]), [
    ["intro", 6, 7],
    ["intro", 8, 9],
    ["closing", 16, 17],
    ["closing", 18, 20],
  ]);
  assertEquals(proseBlocks("# Notes only\n\nOne.\n\nTwo.\n").map((b) => b.section), ["intro", "intro"]);
});

Deno.test("a reply goes right after its paragraph, checked by how it starts", () => {
  const next = replyAfter(prose, "intro", 1, "Noticed: code and more.", "yes", "Jeff", "2026-12-17")!;
  assertEquals(next.split("\n").slice(8, 11), ["Noticed: `code` and *more*.", "", "Reply (Jeff, 2026-12-17): yes"]);
  assertEquals(replyAfter(prose, "intro", 1, "Something else", "yes", "Jeff", "d"), undefined);
});

Deno.test("a dropped paragraph comes back where it was", () => {
  for (const [section, index, starts] of [["closing", 0, "Turned: one."], ["closing", 1, "Tried: two"], ["intro", 0, "Why"]] as const) {
    const d = dropParagraph(prose, section, index, starts)!;
    assertEquals(d.text.includes(starts.slice(0, 6)), false, starts);
    assertEquals(restoreItem(d.text, d.removed, d.at), prose, starts);
  }
});
