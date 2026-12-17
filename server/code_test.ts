import { assertEquals } from "jsr:@std/assert@^1";
import { safeCommit, safePath } from "./code.ts";

Deno.test("the code endpoint reads only inside the repository, at a real commit", () => {
  for (const ok of ["server/code.ts", "src/renderers/lenses.tsx", "README.md"]) assertEquals(safePath(ok), true, ok);
  for (const bad of ["", "/etc/passwd", "../x", "a/../../b", "a//b", "a\\b", "drafts/"]) assertEquals(safePath(bad), false, bad);
  assertEquals(safeCommit("3ee7a8d"), true);
  for (const bad of ["HEAD", "main", "3ee7a8d; rm", "--output=x", ""]) assertEquals(safeCommit(bad), false, bad);
});
