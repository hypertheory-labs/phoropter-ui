// POST /api/files (sendal): the repository's files, as git tracks them, for `#` in the
// explorer. Reads only: `git ls-files` in the repository at hand, only from the app's own
// page. Paths, not contents.

import { sameOrigin } from "./annotate.ts";
import { repoDir } from "./sites.ts";

export async function handleFiles(req: Request): Promise<Response> {
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  if (!sameOrigin(req)) return reply({ error: "Only from this app's own page." }, 403);
  const out = await new Deno.Command("git", { args: ["ls-files", "-z"], cwd: repoDir(), stdout: "piped", stderr: "null" })
    .output();
  if (!out.success) return reply({ error: "git couldn't list the files." }, 500);
  return reply({ files: new TextDecoder().decode(out.stdout).split("\0").filter(Boolean) });
}
