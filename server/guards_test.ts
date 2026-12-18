// The evidence snapshots/writes-and-trust.md asks for: every endpoint that writes or reads
// the repository refuses a request from anywhere but the app's own page, and refuses a path
// that leaves where it belongs. Every request here is refused, so the test writes nothing.
// (A lens *name* with `..` isn't here: it's made safe by lensSlug, so it would write.)

import { assertEquals } from "jsr:@std/assert@^1";
import { handle } from "./app.ts";

const host = "localhost:4280";
const own = `http://${host}`;

function req(path: string, body: unknown, headers: Record<string, string>, method = "POST") {
  return new Request(`http://${headers.host ?? host}${path}`, {
    method,
    headers: { "content-type": "application/json", host, ...headers },
    body: JSON.stringify(body),
  });
}

const endpoints: [string, unknown, string?][] = [
  ["/api/notes", { target: { kind: "draft", sha256: "x" }, action: "comment", text: "hi" }],
  ["/api/lenses", { action: "save", file: "drafts/lenses/a.md", text: "x", sha256: "x" }],
  ["/api/lenses", { action: "list" }],
  ["/api/reference", { kind: "plan", file: "plans/2026-12-13-chiffon.md" }],
  ["/api/code", { path: "README.md", commit: "8b389e3" }],
  ["/api/commits", { shas: ["8b389e3"] }],
  ["/api/files", {}],
  ["/api/settings", { theme: "dark" }, "PUT"],
];

Deno.test("every endpoint refuses another origin, no origin, and a host that isn't loopback", async () => {
  const strangers: Record<string, string>[] = [
    { origin: "http://evil.example" },
    {},
    // DNS rebinding: a name that resolves here, Origin and Host agreeing, neither loopback.
    { origin: "http://evil.example:4280", host: "evil.example:4280" },
  ];
  for (const [path, body, method] of endpoints) {
    for (const h of strangers) {
      const res = await handle(req(path, body, h, method));
      assertEquals(res?.status, 403, `${method ?? "POST"} ${path} from ${JSON.stringify(h)}`);
      await res?.body?.cancel();
    }
  }
});

Deno.test("from the app's own page, a path out of where it belongs is refused", async () => {
  const climbs: [string, unknown][] = [
    ["/api/lenses", { action: "save", file: "drafts/lenses/../../plans/x.md", text: "x", sha256: "x" }],
    ["/api/lenses", { action: "read", file: "drafts/lenses/../../server/app.ts" }],
    ["/api/lenses", { action: "append", lens: { file: "drafts/../plans/x.md" }, plan: "plans/2026-12-13-chiffon.md" }],
    ["/api/lenses", { action: "append", lens: { file: "drafts/lenses/a.md" }, plan: "plans/../server/app.ts" }],
    ["/api/lenses", { action: "focus", file: "drafts/lenses/../../README.md" }],
    // matelasse: a plain reference stays a file in the repository, never in drafts/ or .git/.
    ["/api/lenses", { action: "append", lens: { file: "drafts/lenses/a.md" }, reference: "../etc/passwd" }],
    ["/api/lenses", { action: "append", lens: { file: "drafts/lenses/a.md" }, reference: "/etc/passwd" }],
    ["/api/lenses", { action: "append", lens: { file: "drafts/lenses/a.md" }, reference: "drafts/lenses/focus.md" }],
    ["/api/lenses", { action: "append", lens: { file: "drafts/lenses/a.md" }, reference: ".git/config" }],
    ["/api/notes", { target: { kind: "plan", file: "plans/../README.md" }, action: "comment", text: "x" }],
    ["/api/notes", { target: { kind: "lens", file: "drafts/lenses/../../README.md", sha256: "" }, action: "lens-list" }],
    ["/api/reference", { kind: "plan", file: "plans/../README.md" }],
    ["/api/code", { path: "../etc/passwd", commit: "8b389e3" }],
    ["/api/code", { path: "README.md", commit: "--output=/tmp/x" }],
  ];
  for (const [path, body] of climbs) {
    const res = await handle(req(path, body, { origin: own }));
    const status = res?.status ?? 0;
    assertEquals(status >= 400 && status < 500, true, `${path} ${JSON.stringify(body)} answered ${status}`);
    await res?.body?.cancel();
  }
});

Deno.test("the control: from the app's own page, a fair request is answered", async () => {
  const res = await handle(req("/api/commits", { shas: ["8b389e3"] }, { origin: own }));
  assertEquals(res?.status, 200);
  assertEquals(((await res!.json()).commits as unknown[]).length, 1);
});
