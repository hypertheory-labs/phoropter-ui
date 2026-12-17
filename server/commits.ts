// POST /api/commits (bourette): each commit's date and subject, for the overlay's timeline.
// Reads only: `git log --no-walk` in the repository at hand, the commits hex, only from the
// app's own page.

import { sameOrigin } from "./annotate.ts";
import { safeCommit } from "./code.ts";
import { repoDir } from "./sites.ts";

export interface CommitInfo {
  sha: string;
  date: string;
  subject: string;
}

/** `git log --format=%H%x09%cI%x09%s` output, as commits. */
export function parseLog(out: string): CommitInfo[] {
  return out.split("\n").filter(Boolean).map((l) => {
    const [sha, date, ...subject] = l.split("\t");
    return { sha, date, subject: subject.join("\t") };
  });
}

export async function handleCommits(req: Request): Promise<Response> {
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  if (!sameOrigin(req)) return reply({ error: "Only from this app's own page." }, 403);
  const { shas } = (await req.json()) as { shas: string[] };
  const asked = [...new Set(shas ?? [])].filter(safeCommit).slice(0, 200);
  if (!asked.length) return reply({ commits: [] });
  const out = await new Deno.Command("git", {
    args: ["log", "--no-walk", "--format=%H%x09%cI%x09%s", ...asked],
    cwd: repoDir(),
    stdout: "piped",
    stderr: "piped",
  }).output();
  return reply({ commits: out.success ? parseLog(new TextDecoder().decode(out.stdout)) : [] });
}
