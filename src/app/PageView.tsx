import { useQuery } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { pageQuery, sitesQuery } from "./api.ts";
import { text } from "../microdata/microdata.ts";
import type { Target } from "../../server/annotate.ts";
import type { Page } from "../substrate/page.ts";
import { HyperLink, PageContext } from "./links.tsx";
import { SafeHtml } from "./SafeHtml.tsx";
import { ItemView } from "../renderers/registry.tsx";

export function PageView({ site, path }: { site: string; path: string }) {
  const { data, error, isPending, isFetching } = useQuery(pageQuery(site, path));
  const { data: sites } = useQuery(sitesQuery);
  const local = sites?.sites.find((s) => s.id === site)?.local ?? false;
  const hash = useLocation({ select: (l) => l.hash });

  useEffect(() => {
    if (!data) return;
    if (hash) document.getElementById(decodeURIComponent(hash))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [data, hash]);

  if (isPending) return <p className="p-6 text-stone-500">Reading {path || "the home page"}…</p>;
  if (error) return <p className="p-6 text-rose-700">Couldn't read <code>{path}</code>: {String(error.message)}</p>;

  const { page, status } = data;
  // The page's own ways out, minus the ones the shell already offers.
  const ways = page.links.filter((l) => !l.rel.includes("profile") || l.rel.length > 1);

  return (
    <PageContext.Provider
      value={{
        site,
        path,
        local,
        annotate: local ? annotateTarget(page) : undefined,
        collect: local && (page.kind === "plan" || page.kind === "asBuilt") && page.main ? text(page.main, "file") : undefined,
      }}
    >
      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-2">
          {page.header ? <ItemView name="(header)" item={page.header} /> : <span />}
          <nav className="flex flex-wrap gap-3 text-xs">
            {ways.map((l, i) => (
              <HyperLink key={i} href={l.href} rel={l.rel.join(" ")} className="text-sky-700 hover:underline">
                {l.text || l.rel.join(" ")}
              </HyperLink>
            ))}
            {isFetching && <span className="text-stone-400">reading…</span>}
          </nav>
        </div>
        {status >= 400 && <p className="text-rose-700">The site answered {status}.</p>}
        <p className="font-mono text-xs text-stone-400">
          page:{page.kind}{page.listOf ? ` of ${page.listOf}` : ""}
        </p>
        {page.main
          ? <ItemView name={`page:${page.kind}`} item={page.main} />
          : <DocumentBody doc={page.doc} />}
        {page.others.map((item, i) => <ItemView key={i} name="(other)" item={item} />)}
      </div>
    </PageContext.Provider>
  );
}

/** Where notes on a page go: the draft, checked by its hash, or a landed plan by its file. */
function annotateTarget(page: Page): Target | undefined {
  if (page.kind === "draft") {
    const sha256 = page.header && text(page.header, "sha256");
    return sha256 ? { kind: "draft", sha256 } : undefined;
  }
  if (page.kind === "plan") {
    const file = page.main && text(page.main, "file");
    return file ? { kind: "plan", file } : undefined;
  }
  return undefined;
}

/** A page with no item, like the guide or the profile: its prose is the content. */
function DocumentBody({ doc }: { doc: Document }) {
  const main = doc.querySelector("main") ?? doc.body;
  return <SafeHtml element={main} className="max-w-3xl" />;
}
