import { useRouter } from "@tanstack/react-router";
import { createContext, type ReactNode, useContext } from "react";
import type { Target } from "../../server/annotate.ts";

/** Where the page being drawn lives, so its relative links resolve against it. */
export interface PageContextValue {
  site: string;
  /** The page's path on its site, like `plans/worsted/`. */
  path: string;
  /** Where notes on this page go, when it takes them: the local site's draft or plans (dimity). */
  annotate?: Target;
  /** The site is the repository at hand, so it takes notes and lenses. */
  local?: boolean;
  /** On a plan or as-built of the local site, its file, for "+ lens" (chiffon). */
  collect?: string;
  /** What "copy for Claude" makes references from: a plan's file, or the draft (flannel). */
  copy?: { kind: "plan"; file: string } | { kind: "draft" };
}

export const PageContext = createContext<PageContextValue>({ site: "", path: "" });

export function usePageContext() {
  return useContext(PageContext);
}

const virtualOrigin = "http://site.invalid";

/** A page's href, resolved: a path in the app when it's on the same site, else the web. */
export function resolveHref(ctx: PageContextValue, href: string): { internal: boolean; href: string } {
  const url = new URL(href, `${virtualOrigin}/${ctx.path}`);
  if (url.origin === virtualOrigin) {
    return { internal: true, href: `/s/${ctx.site}${url.pathname}${url.hash}` };
  }
  return { internal: false, href: url.href };
}

export function HyperLink(
  { href, rel, children, className }: { href: string; rel?: string; children: ReactNode; className?: string },
) {
  const ctx = useContext(PageContext);
  const router = useRouter();
  const target = resolveHref(ctx, href);
  if (!target.internal) {
    return (
      <a href={target.href} rel={`${rel ?? ""} noreferrer`.trim()} target="_blank" className={className}>
        {children}
      </a>
    );
  }
  return (
    <a
      href={target.href}
      data-rel={rel}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        router.navigate({ href: target.href });
      }}
    >
      {children}
    </a>
  );
}
