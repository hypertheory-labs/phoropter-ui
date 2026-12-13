// Pages pass through untouched (cambric): the server fetches a site's page and returns
// its HTML as it came. Parsing it here would make a second representation.

import type { Site } from "./sites.ts";

/** The upstream URL for a path on a site, or undefined if the path would leave it. */
export function upstreamUrl(site: Site, path: string): URL | undefined {
  const base = new URL(site.url);
  const target = new URL(path.replace(/^\/+/, ""), base);
  if (target.origin !== base.origin || !target.pathname.startsWith(base.pathname)) return undefined;
  return target;
}

export async function passThrough(site: Site, path: string, search: string): Promise<Response> {
  const target = upstreamUrl(site, path);
  if (!target) return new Response("That path leaves the site.", { status: 400 });
  target.search = search;
  let upstream: Response;
  try {
    upstream = await fetch(target, { headers: { accept: "text/html" }, redirect: "follow" });
  } catch (e) {
    return new Response(`Couldn't reach ${target}: ${(e as Error).message}`, {
      status: 502,
      headers: { "x-phoropter-ui-unreachable": "1" },
    });
  }
  const headers = new Headers({ "cache-control": "no-store" });
  const type = upstream.headers.get("content-type");
  if (type) headers.set("content-type", type);
  // Where the page really came from, so the client resolves its relative links.
  headers.set("x-phoropter-ui-upstream", upstream.url || target.href);
  return new Response(upstream.body, { status: upstream.status, headers });
}
