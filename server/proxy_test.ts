import { assertEquals } from "jsr:@std/assert@^1";
import { upstreamUrl } from "./proxy.ts";

const pages = { id: "p", title: "p", url: "https://example.github.io/project/", local: false };
const local = { id: "local", title: "l", url: "http://localhost:4175/", local: true };

Deno.test("a path resolves under its site", () => {
  assertEquals(upstreamUrl(pages, "plans/worsted/")?.href, "https://example.github.io/project/plans/worsted/");
  assertEquals(upstreamUrl(local, "")?.href, "http://localhost:4175/");
});

Deno.test("a path can't leave its site", () => {
  for (const path of ["../other/", "../../", "//evil.example/", "https://evil.example/", "/project/../x"]) {
    const url = upstreamUrl(pages, path);
    if (url) {
      assertEquals(url.origin, "https://example.github.io", path);
      assertEquals(url.pathname.startsWith("/project/"), true, path);
    }
  }
});
