// The app's back end, as one fetch handler. In development Vite mounts it; built, it's
// served by server/main.ts, which is what `deno desktop` will wrap.

import { handleNotes, sameOrigin } from "./annotate.ts";
import { handleLenses } from "./lensesApi.ts";
import { passThrough } from "./proxy.ts";
import { handleReference } from "./reference.ts";
import { handleCode } from "./code.ts";
import { handleCommits } from "./commits.ts";
import { handleFiles } from "./files.ts";
import { readSettings, type Settings, writeSettings } from "./settings.ts";
import { bookmarkSite, localState, type Site } from "./sites.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export interface SitesBody {
  sites: Site[];
  repo: string;
  /** Why the repository at hand has no site, when it hasn't. */
  localProblem?: string;
}

async function sites(refresh: boolean): Promise<SitesBody> {
  const local = await localState(refresh);
  const settings = await readSettings();
  return {
    sites: [...(local.site ? [local.site] : []), ...settings.bookmarks.map(bookmarkSite)],
    repo: local.repo,
    localProblem: local.problem,
  };
}

async function findSite(id: string): Promise<Site | undefined> {
  return (await sites(false)).sites.find((s) => s.id === id);
}

/** Handles the app's own paths, or returns undefined for anything else. */
export async function handle(req: Request): Promise<Response | undefined> {
  const url = new URL(req.url);
  const path = url.pathname;

  if (path === "/api/sites" && req.method === "GET") {
    return json(await sites(url.searchParams.has("refresh")));
  }

  if (path === "/api/notes" && req.method === "POST") return handleNotes(req);
  if (path === "/api/lenses" && req.method === "POST") return handleLenses(req);
  if (path === "/api/reference" && req.method === "POST") return handleReference(req);
  if (path === "/api/code" && req.method === "POST") return handleCode(req);
  if (path === "/api/commits" && req.method === "POST") return handleCommits(req);
  if (path === "/api/files" && req.method === "POST") return handleFiles(req);

  if (path === "/api/settings") {
    if (req.method === "GET") return json(await readSettings());
    if (req.method === "PUT") {
      if (!sameOrigin(req)) return json({ error: "Settings are written only from this app's own page." }, 403);
      // Only what changed, merged into the file as it is now: the client's copy can be
      // stale, and the server writes settings too (lastLens, author).
      const changed = (await req.json()) as Partial<Settings>;
      const next = { ...(await readSettings()), ...changed };
      await writeSettings(next);
      return json(next);
    }
  }

  const m = path.match(/^\/site\/([^/]+)\/(.*)$/);
  if (m && req.method === "GET") {
    const [, id, rest] = m;
    let site = await findSite(id);
    if (!site) return new Response(`No site "${id}".`, { status: 404 });
    let res = await passThrough(site, decodeURI(rest), url.search);
    // phoropter's port can move between sessions: ask once more before giving up.
    if (site.local && res.headers.has("x-phoropter-ui-unreachable")) {
      site = (await localState(true)).site;
      if (site) res = await passThrough(site, decodeURI(rest), url.search);
    }
    return res;
  }

  return undefined;
}
