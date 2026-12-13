// The built app: the handler plus dist/, on loopback. Under `deno desktop` the binary
// gives the address in DENO_SERVE_ADDRESS; in a browser, 4280 or the next free port.

import { serveDir } from "jsr:@std/http@^1/file-server";
import { handle } from "./app.ts";

const dist = new URL("../dist/", import.meta.url).pathname;

async function handler(req: Request): Promise<Response> {
  const own = await handle(req);
  if (own) return own;
  const res = await serveDir(req, { fsRoot: dist, quiet: true });
  if (res.status !== 404) return res;
  // The client routes everything else.
  return new Response(await Deno.readFile(`${dist}index.html`), { headers: { "content-type": "text/html" } });
}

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
