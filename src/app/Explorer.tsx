// The explorer (brocade): the reference, beside the work. Type to filter; `esc` from the
// filter to the list, where `j`/`k` move, `enter` opens, `i` inserts the reference into
// the note you came from, `a` adds it to the open lens, `y` copies it for Claude; `/`
// filters again, and `esc` closes. Everything in it is from phoropter's pages.
// It opens on the list, as nvim-tree does; `↓`, `tab` or `ctrl+j` from the filter go
// back to the list (Jeff: with nothing typed there was no way down).

import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { has, items, text } from "../microdata/microdata.ts";
import { isLensFile, post } from "../renderers/lenses.tsx";
import { pageQuery } from "./api.ts";
import { useKeys } from "./keys.tsx";
import { withZoom } from "./zoom.tsx";

interface Row {
  kind: "plan" | "entry" | "guess" | "lens" | "file" | "code";
  label: string;
  sub: string;
  /** The page, as a path on the site. */
  path: string;
  /** What a reference is made from. */
  plan?: string;
  entry?: { kind: string; title: string };
  /** A reference that needs no server: a lens's file, a file's path. */
  fixed?: string;
  /** For a plan: its entries' rows. */
  children?: Row[];
}

const span = (ref: string) => (ref.includes("`") ? "`` " + ref + " ``" : "`" + ref + "`");

async function referenceFor(row: Row): Promise<string> {
  if (row.fixed) return row.fixed;
  if (!row.plan) throw new Error("Nothing to refer to.");
  const res = await fetch("/api/reference", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind: "plan", file: row.plan, entry: row.entry }),
  });
  const reply = await res.json();
  if (!res.ok) throw new Error(reply.error);
  return reply.reference as string;
}

/** A path on the site, from an href on the page at `base`. */
const resolve = (base: string, href: string) => new URL(href, `http://x/${base}`).pathname.slice(1) + new URL(href, `http://x/${base}`).hash;

export function Explorer({ site, onClose }: { site: string; onClose: () => void }) {
  const keys = useKeys();
  const router = useRouter();
  const client = useQueryClient();
  const [filter, setFilter] = useState("");
  const [mode, setMode] = useState<"filter" | "list">("list");
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [said, setSaid] = useState<string | undefined>();
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const plansList = useQuery(pageQuery(site, "plans/"));
  const home = useQuery(pageQuery(site, ""));
  const lenses = useQuery(pageQuery(site, "lenses/"));
  const files = useQuery(pageQuery(site, "files/"));
  // `#`: the working tree's files by path, for the repository here only (sendal).
  const isCode = filter.trimStart().startsWith("#");
  const codeTerms = filter.trim().slice(1).trim().toLowerCase().split(/\s+/).filter(Boolean);
  const local = site === "local";
  const tracked = useQuery({
    queryKey: ["tracked-files"],
    queryFn: async (): Promise<{ files: string[] }> => {
      const res = await fetch("/api/files", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      if (!res.ok) throw new Error((await res.json()).error);
      return res.json();
    },
    enabled: isCode && local,
  });
  const planPaths = (plansList.data?.page.main ? items(plansList.data.page.main, "plan") : [])
    .map((p) => resolve("plans/", text(p, "url") ?? ""))
    .reverse(); // newest first
  // Every plan's page, read once and kept, so entries can be filtered by title.
  const planPages = useQueries({ queries: planPaths.map((p) => pageQuery(site, p)) });

  const plans: Row[] = planPaths.flatMap((path, i) => {
    const main = planPages[i]?.data?.page.main;
    if (!main) return [];
    const file = text(main, "file") ?? "";
    const name = text(main, "name") ?? "";
    return [{
      kind: "plan" as const,
      label: text(main, "title") ?? name,
      sub: `${name} · ${text(main, "date") ?? ""}`,
      path,
      plan: file,
      children: items(main, "entry").map((e) => ({
        kind: "entry" as const,
        label: text(e, "title") ?? "",
        sub: `${text(e, "kind")} · ${name}`,
        path: `${path}#${e.element.getAttribute("id") ?? ""}`,
        plan: file,
        entry: { kind: text(e, "kind") ?? "", title: text(e, "title") ?? "" },
      })),
    }];
  });
  const byName = new Map(plans.map((p) => [p.sub.split(" · ")[0], p.plan]));
  const guesses: Row[] = (home.data?.page.main ? items(home.data.page.main, "openGuess") : []).map((g) => ({
    kind: "guess",
    label: text(g, "title") ?? "",
    sub: `open guess · ${text(g, "plan")}`,
    path: resolve("", text(g, "url") ?? ""),
    plan: byName.get(text(g, "plan") ?? ""),
    entry: { kind: "Guess", title: text(g, "title") ?? "" },
  }));
  const lensRows: Row[] = (lenses.data?.page.main ? items(lenses.data.page.main, "lens") : [])
    .filter((l) => isLensFile(text(l, "file")))
    .map((l) => ({
      kind: "lens",
      label: text(l, "title") ?? "",
      sub: text(l, "file") ?? "",
      path: resolve("lenses/", text(l, "url") ?? ""),
      fixed: text(l, "file"),
    }));
  const fileRows: Row[] = (files.data?.page.main ? items(files.data.page.main, "place") : []).map((f) => ({
    kind: "file",
    label: text(f, "file") ?? text(f, "name") ?? "",
    sub: `file${has(f, "entryCount") ? ` · ${text(f, "entryCount")} entries` : ""}`,
    path: resolve("files/", text(f, "url") ?? ""),
    fixed: text(f, "file") ?? text(f, "name"),
  }));

  const stories = new Map(fileRows.map((f) => [f.fixed ?? "", f.sub]));
  const codeRows: Row[] = isCode && local
    ? (tracked.data?.files ?? [])
      .filter((f) => codeTerms.every((t) => f.toLowerCase().includes(t)))
      .slice(0, 80)
      .map((f) => ({
        kind: "code" as const,
        label: f,
        sub: stories.get(f)?.replace(/^file · /, "") ?? "",
        path: f,
        fixed: f,
      }))
    : [];

  const rows: Row[] = useMemo(() => {
    if (isCode) return codeRows;
    const q = filter.trim().toLowerCase();
    if (!q) {
      return [
        ...plans.flatMap((p) => [p, ...(open.has(p.path) ? p.children ?? [] : [])]),
        ...guesses,
        ...lensRows,
      ];
    }
    const all = [...plans, ...plans.flatMap((p) => p.children ?? []), ...guesses, ...lensRows, ...fileRows];
    return all.filter((r) => `${r.label} ${r.sub}`.toLowerCase().includes(q)).slice(0, 80);
    // Rebuilt from the pages on every render; cheap at this size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, open, plans.length, guesses.length, lensRows.length, fileRows.length, planPages.filter((p) => p.data).length, tracked.data]);

  const row = rows[Math.min(at, rows.length - 1)];
  const canInsert = !!keys.editor && !!row && (!!row.plan || !!row.fixed);
  const canAdd = !!keys.openLens && !!row?.plan;

  useEffect(() => {
    panel.current?.focus();
  }, []);
  useEffect(() => {
    setAt(0);
  }, [filter]);
  useEffect(() => {
    panel.current?.querySelector(`[data-row="${at}"]`)?.scrollIntoView({ block: "nearest" });
  }, [at]);

  const act = async (what: "open" | "insert" | "add" | "copy") => {
    if (!row) return;
    setSaid(undefined);
    try {
      if (what === "open") {
        if (row.kind === "plan" && !filter.trim()) {
          const next = new Set(open);
          next.has(row.path) ? next.delete(row.path) : next.add(row.path);
          setOpen(next);
          return;
        }
        onClose();
        if (row.kind === "code") {
          // The code at the commit the site was built at, in the overlay over this page.
          const commit = home.data?.page.header ? text(home.data.page.header, "commit") : undefined;
          if (!commit) throw new Error("No commit to open it at yet.");
          const loc = router.state.location;
          router.navigate({ href: `${loc.pathname}${withZoom(loc.searchStr, { file: row.path, commit })}` });
          return;
        }
        router.navigate({ href: `/s/${site}/${row.path}` });
      } else if (what === "insert" && canInsert) {
        const ref = await referenceFor(row);
        onClose();
        keys.editor!.insert(span(ref));
      } else if (what === "add" && canAdd) {
        const r = await post({ action: "append", lens: { file: keys.openLens! }, plan: row.plan, entry: row.entry });
        client.invalidateQueries({ queryKey: ["page", site] });
        setSaid(r.added ? `Added to ${keys.openLens}.` : `Already in ${keys.openLens}.`);
      } else if (what === "copy") {
        const ref = await referenceFor(row);
        await navigator.clipboard.writeText(ref).then(
          () => setSaid(`Copied: ${ref}`),
          () => setSaid(`For Claude: ${ref}`),
        );
      }
    } catch (e) {
      setSaid((e as Error).message);
    }
  };

  const toList = () => {
    setMode("list");
    input.current?.blur();
    panel.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const move = (d: number) => setAt((n) => Math.max(0, Math.min(rows.length - 1, n + d)));
    // From the filter, down goes into the list.
    if (mode === "filter" && (e.key === "ArrowDown" || e.key === "Tab" || (e.ctrlKey && e.key === "j"))) {
      e.preventDefault();
      return toList();
    }
    if (e.key === "ArrowDown" || (e.ctrlKey && e.key === "j")) return (e.preventDefault(), move(1));
    if (e.key === "ArrowUp" || (e.ctrlKey && e.key === "k")) return (e.preventDefault(), move(-1));
    if (e.key === "Enter") return (e.preventDefault(), act("open"));
    if (e.key === "Escape") {
      e.preventDefault();
      if (mode === "filter") toList();
      else onClose();
      return;
    }
    if (mode === "list") {
      const k: Record<string, () => void> = {
        j: () => move(1),
        k: () => move(-1),
        i: () => act("insert"),
        a: () => act("add"),
        y: () => act("copy"),
        "/": () => {
          setMode("filter");
          input.current?.focus();
        },
      };
      if (k[e.key]) {
        e.preventDefault();
        k[e.key]();
      }
    }
  };

  const loading = plansList.isPending || planPages.some((p) => p.isPending);
  const hints = [
    isCode ? "enter open its code" : "enter open",
    ...(canInsert ? ["i insert in the note"] : []),
    ...(canAdd ? ["a add to the lens"] : []),
    "y copy for Claude",
    mode === "list" ? "j/k move · / filter" : "↓ or esc to the list",
    "esc close",
  ];

  return (
    <div
      ref={panel}
      tabIndex={-1}
      onKeyDown={onKey}
      className="fixed inset-y-0 right-0 z-40 flex w-[30rem] max-w-full flex-col border-l border-stone-300 bg-white shadow-2xl outline-none"
    >
      <div className="border-b border-stone-200 p-2">
        <input
          ref={input}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onFocus={() => setMode("filter")}
          placeholder="Plans, entries, guesses, lenses, files… or # and a path, for code"
          className="w-full rounded border border-stone-300 px-2 py-1"
        />
        <p className="mt-1 text-[11px] text-stone-500">
          {loading ? "Reading every plan… " : ""}
          {hints.join(" · ")}
        </p>
      </div>
      <ul className="flex-1 overflow-y-auto py-1 text-sm">
        {rows.map((r, i) => (
          <li
            key={`${r.kind}:${r.path}`}
            data-row={i}
            onMouseDown={(e) => {
              e.preventDefault();
              setAt(i);
            }}
            onDoubleClick={() => act("open")}
            className={`cursor-default px-3 py-1 ${r.kind === "entry" && !filter ? "pl-8" : ""} ${
              i === at ? (mode === "list" ? "bg-amber-100" : "bg-stone-100") : ""
            }`}
          >
            <div className={`truncate ${r.kind === "code" ? "font-mono text-xs" : ""}`}>
              {r.kind === "plan" && !filter && <span className="mr-1 text-stone-400">{open.has(r.path) ? "▾" : "▸"}</span>}
              {r.label}
            </div>
            {r.sub && <div className="truncate text-xs text-stone-500">{r.sub}</div>}
          </li>
        ))}
        {isCode && !local && (
          <li className="px-3 py-2 text-stone-500">
            # finds code in the repository here. Another project's code is a forge link away, from enhance on its views.
          </li>
        )}
        {!loading && rows.length === 0 && !(isCode && !local) && <li className="px-3 py-2 text-stone-500">Nothing matches.</li>}
      </ul>
      {said && <p className="border-t border-stone-200 p-2 font-mono text-xs text-emerald-700">{said}</p>}
    </div>
  );
}
