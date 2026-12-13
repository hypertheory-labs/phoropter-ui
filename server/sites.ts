// Which sites the app can read: the repository it was started in, served by
// phoropter, and the bookmarks. Running `phoropter url` is the one thing the app runs
// of phoropter's.

import type { Bookmark } from "./settings.ts";

export interface Site {
  id: string;
  title: string;
  url: string;
  /** Only the site for the repository at hand takes notes and lenses. */
  local: boolean;
}

export interface LocalState {
  repo: string;
  site?: Site;
  /** Why there's no local site, in words. */
  problem?: string;
}

export function repoDir(): string {
  return Deno.env.get("PHOROPTER_UI_REPO") ?? Deno.cwd();
}

async function phoropterUrl(dir: string): Promise<{ url?: string; problem?: string }> {
  try {
    const out = await new Deno.Command("phoropter", { args: ["url"], cwd: dir, stdout: "piped", stderr: "piped" })
      .output();
    const stdout = new TextDecoder().decode(out.stdout).trim();
    const stderr = new TextDecoder().decode(out.stderr).trim();
    if (out.success && stdout.startsWith("http")) return { url: stdout.endsWith("/") ? stdout : `${stdout}/` };
    return { problem: stderr || stdout || "phoropter url found no server" };
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return { problem: "phoropter isn't on PATH" };
    throw e;
  }
}

let cached: LocalState | undefined;

/** Finds the local site, asking phoropter again when `refresh` (the port can move). */
export async function localState(refresh = false): Promise<LocalState> {
  if (cached && !refresh) return cached;
  const repo = repoDir();
  const { url, problem } = await phoropterUrl(repo);
  const name = repo.slice(repo.lastIndexOf("/") + 1);
  cached = url ? { repo, site: { id: "local", title: name, url, local: true } } : { repo, problem };
  return cached;
}

export function bookmarkSite(b: Bookmark): Site {
  return { id: b.id, title: b.title, url: b.url.endsWith("/") ? b.url : `${b.url}/`, local: false };
}
