// The built app: the handler plus dist/, on loopback. Started from a terminal in the
// repository (boucle): `phoropter-ui [address of phoropter's site]`. Under `deno desktop`
// the binary gives the address to serve on in DENO_SERVE_ADDRESS; in a browser, 4280 or
// the next free port.

import { serveDir } from "jsr:@std/http@^1/file-server";
import { handle } from "./app.ts";
import { themed } from "./settings.ts";
import { gitTop, localState, useAddress } from "./sites.ts";

const dist = new URL("../dist/", import.meta.url).pathname;

function fail(why: string): never {
  console.error(`phoropter-ui: ${why}`);
  Deno.exit(1);
}

/** Checks there's a repository and a site to read before anything is served. */
async function preflight() {
  const [arg, ...rest] = Deno.args;
  if (rest.length || (arg && !/^https?:\/\/[^/]/.test(arg))) {
    console.error("usage: phoropter-ui [address of phoropter's site]\n  run it in the repository you're working in");
    Deno.exit(2);
  }
  if (!Deno.env.get("PHOROPTER_UI_REPO") && !gitTop(Deno.cwd())) {
    fail(`${Deno.cwd()} isn't in a git repository. cd into the repository you're working in, then run it again.`);
  }
  if (arg) {
    useAddress(arg);
    try {
      await fetch(arg, { signal: AbortSignal.timeout(3000) }).then((r) => r.body?.cancel());
    } catch {
      fail(`nothing answers at ${arg}. Is phoropter running there?`);
    }
    return;
  }
  const { repo, problem } = await localState(true);
  if (problem) {
    fail(
      `no phoropter site for ${repo}: ${problem}\n` +
        "Or, if phoropter is running and can't be found, give its address: phoropter-ui http://localhost:4175/",
    );
  }
}

async function page(): Promise<Response> {
  const html = await themed(await Deno.readTextFile(`${dist}index.html`));
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

async function handler(req: Request): Promise<Response> {
  const own = await handle(req);
  if (own) return own;
  const { pathname } = new URL(req.url);
  if (pathname === "/" || pathname === "/index.html") return page();
  const res = await serveDir(req, { fsRoot: dist, quiet: true });
  if (res.status !== 404) return res;
  // The client routes everything else.
  return page();
}

await preflight();

if (Deno.env.get("DENO_SERVE_ADDRESS")) {
  Deno.serve(handler);
} else {
  for (let port = 4280; ; port++) {
    try {
      Deno.serve({
        hostname: "127.0.0.1",
        port,
        onListen: () => console.log(`phoropter-ui at http://localhost:${port}/`),
      }, handler);
      break;
    } catch (e) {
      if (!(e instanceof Deno.errors.AddrInUse) || port > 4380) throw e;
    }
  }
}
