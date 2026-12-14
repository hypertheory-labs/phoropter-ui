import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import type { IncomingMessage, ServerResponse } from "node:http";
import { handle } from "./server/app.ts";
import { themed } from "./server/settings.ts";

// The app's back end inside Vite's dev server: one port, one ssh forward (cambric).
function backEnd(): Plugin {
  return {
    name: "phoropter-ui-back-end",
    apply: "serve", // built, server/main.ts does both
    transformIndexHtml: (html) => themed(html),
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
        if (!req.url || !/^\/(api|site)\//.test(req.url)) return next();
        try {
          const chunks: Uint8Array[] = [];
          for await (const chunk of req) chunks.push(chunk as Uint8Array);
          const body = chunks.length ? new Blob(chunks as BlobPart[]) : undefined;
          const request = new Request(new URL(req.url, `http://${req.headers.host ?? "localhost"}`), {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
          });
          const response = await handle(request);
          if (!response) return next();
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(new Uint8Array(await response.arrayBuffer()));
        } catch (e) {
          res.statusCode = 500;
          res.end(String(e));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [backEnd(), react(), tailwindcss()],
  server: { host: "127.0.0.1", port: 4280, strictPort: false },
  preview: { host: "127.0.0.1", port: 4280 },
});
