import { assertEquals, assertThrows } from "jsr:@std/assert@^1";
import { appendTo, insertItem, lensSlug, newLens, reference, span } from "./lenses.ts";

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
