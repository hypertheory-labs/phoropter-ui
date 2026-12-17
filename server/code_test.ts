import { assertEquals } from "jsr:@std/assert@^1";
import { safeCommit, safePath } from "./code.ts";

Deno.test("the code endpoint reads only inside the repository, at a real commit", () => {
  for (const ok of ["server/code.ts", "src/renderers/lenses.tsx", "README.md"]) assertEquals(safePath(ok), true, ok);
  for (const bad of ["", "/etc/passwd", "../x", "a/../../b", "a//b", "a\\b", "drafts/"]) assertEquals(safePath(bad), false, bad);
  assertEquals(safeCommit("3ee7a8d"), true);
  for (const bad of ["HEAD", "main", "3ee7a8d; rm", "--output=x", ""]) assertEquals(safeCommit(bad), false, bad);
});

import { parseLog } from "./commits.ts";

Deno.test("a commit's date and subject come from git's log, tabs in a subject kept", () => {
  assertEquals(parseLog("abc\t2026-12-13T18:21:08-05:00\tvelveteen: dark mode\ndef\t2026-12-14T01:00:00Z\ta\tb\n"), [
    { sha: "abc", date: "2026-12-13T18:21:08-05:00", subject: "velveteen: dark mode" },
    { sha: "def", date: "2026-12-14T01:00:00Z", subject: "a\tb" },
  ]);
});
