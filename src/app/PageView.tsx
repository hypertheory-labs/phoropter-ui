import { useQuery } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { pageQuery } from "./api.ts";
import { HyperLink, PageContext } from "./links.tsx";
import { SafeHtml } from "./SafeHtml.tsx";
import { ItemView } from "../renderers/registry.tsx";

export function PageView({ site, path }: { site: string; path: string }) {
  const { data, error, isPending, isFetching } = useQuery(pageQuery(site, path));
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
    <PageContext.Provider value={{ site, path }}>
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

/** A page with no item, like the guide or the profile: its prose is the content. */
function DocumentBody({ doc }: { doc: Document }) {
  const main = doc.querySelector("main") ?? doc.body;
  return <SafeHtml element={main} className="max-w-3xl" />;
}
