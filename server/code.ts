// POST /api/code (moquette): a file's text at a commit, for the overlay. Reads only: `git
// show <commit>:<path>` in the repository at hand. The path stays inside it, the commit is
// a hex sha, and only the app's own page may ask, like every endpoint.

import { sameOrigin } from "./annotate.ts";
import { repoDir } from "./sites.ts";

export interface CodeRequest {
  path: string;
  commit: string;
}

const maxBytes = 2_000_000;

/** A repository-relative path with no way out of it. */
export function safePath(path: string): boolean {
  return !!path && !path.startsWith("/") && !path.includes("\\") && !path.split("/").some((p) => p === ".." || p === "");
}

export const safeCommit = (c: string) => /^[0-9a-f]{4,40}$/.test(c);

export async function handleCode(req: Request): Promise<Response> {
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  if (!sameOrigin(req)) return reply({ error: "Only from this app's own page." }, 403);
  const body = (await req.json()) as CodeRequest;
  if (!safePath(body.path)) return reply({ error: `Not a path in the repository: ${body.path}` }, 400);
  if (!safeCommit(body.commit)) return reply({ error: `Not a commit: ${body.commit}` }, 400);
  const out = await new Deno.Command("git", {
    args: ["show", `${body.commit}:${body.path}`],
    cwd: repoDir(),
    stdout: "piped",
    stderr: "piped",
  }).output();
  if (!out.success) {
    return reply({ error: new TextDecoder().decode(out.stderr).trim() || "git couldn't show it." }, 404);
  }
  if (out.stdout.length > maxBytes) return reply({ error: "That file is too big to show here." }, 413);
  return reply({ text: new TextDecoder().decode(out.stdout) });
}
