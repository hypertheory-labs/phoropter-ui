// Enhance (moquette): the code in its file, at a commit, in an overlay you visit. Past the
// line the pair drew ("the line between home and exploring is the code itself"): what's
// here is the app's own reading of git, nobody's claim. What leaves is plain references,
// through a cart that lives only in memory until it becomes a lens or is copied.

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useRouter } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { all, type Item, items, text } from "../microdata/microdata.ts";
import { pageQuery, useSettings } from "./api.ts";
import { HyperLink, sitePath, usePageContext } from "./links.tsx";
import { useKeys } from "./keys.tsx";
import { isLensFile } from "../renderers/lenses.tsx";

export interface ZoomTarget {
  file: string;
  commit: string;
  start?: number;
  end?: number;
  /** The entry it was opened from, as its address on the site: `plans/x/#id`. */
  entry?: string;
}

/** The entry a code view belongs to, when the page drawing it isn't that entry's own (a tour). */
export const ZoomFrom = createContext<string | undefined>(undefined);

function readZoom(search: string): ZoomTarget | undefined {
  const q = new URLSearchParams(search);
  const file = q.get("zf"), commit = q.get("zc");
  if (!file || !commit) return undefined;
  const [start, end] = (q.get("zl") ?? "").split("-").map(Number);
  return { file, commit, start: start || undefined, end: end || start || undefined, entry: q.get("ze") ?? undefined };
}

function withZoom(search: string, t: ZoomTarget | undefined): string {
  const q = new URLSearchParams(search);
  for (const k of ["zf", "zc", "zl", "ze"]) q.delete(k);
  if (t) {
    q.set("zf", t.file);
    q.set("zc", t.commit);
    if (t.start) q.set("zl", t.end && t.end !== t.start ? `${t.start}-${t.end}` : `${t.start}`);
    if (t.entry) q.set("ze", t.entry);
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

function useZoomNav() {
  const router = useRouter();
  const location = useLocation();
  return (t: ZoomTarget | undefined, replace = false) =>
    router.navigate({ href: `${location.pathname}${withZoom(location.searchStr, t)}${location.hash ? `#${location.hash}` : ""}`, replace });
}

/** "enhance" on a code view: the overlay here; for another project's site, its forge. */
export function EnhanceButton({ target }: { target: ZoomTarget }) {
  const ctx = usePageContext();
  const open = useZoomNav();
  const button = "rounded border border-stone-300 bg-white px-1.5 py-0 text-xs text-stone-600 hover:bg-stone-100";
  if (ctx.local) {
    return (
      <button type="button" className={button} onClick={() => open(target)} data-key-action="zoom" title="The code in its file (space z)">
        enhance
      </button>
    );
  }
  if (!ctx.repository) return null;
  const lines = target.start ? `#L${target.start}${target.end && target.end !== target.start ? `-L${target.end}` : ""}` : "";
  return (
    <a href={`${ctx.repository}/blob/${target.commit}/${target.file}${lines}`} target="_blank" rel="noreferrer" className={button}>
      enhance ↗
    </a>
  );
}

// the cart: in memory only, until it's a lens or copied

export type CartItem =
  | { kind: "entry"; reference: string; plan: string; entryKind: string; title: string }
  | { kind: "code"; file: string; commit: string; start: number; end: number };

let cart: CartItem[] = [];
const listeners = new Set<() => void>();
const setCart = (next: CartItem[]) => {
  cart = next;
  listeners.forEach((l) => l());
};
function useCart(): CartItem[] {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => cart);
}
const take = (item: CartItem) => {
  const same = (a: CartItem) => JSON.stringify(a) === JSON.stringify(item);
  if (!cart.some(same)) setCart([...cart, item]);
};

const codeLine = (c: Extract<CartItem, { kind: "code" }>) =>
  `\`${c.file}\` @${c.commit.slice(0, 7)}, ${c.start === c.end ? `line ${c.start}` : `lines ${c.start}–${c.end}`}`;

const span = (ref: string) => ref.includes("`") ? `\`\` ${ref} \`\`` : `\`${ref}\``;

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const reply = await res.json();
  if (!res.ok) throw new Error(reply.error ?? `The server answered ${res.status}.`);
  return reply;
}

/** An entry on a file's page, as a reference with its title as written (flannel's rule). */
async function referenceOf(e: Item, url: string): Promise<string> {
  const r = await post("/api/reference", {
    kind: "planName",
    name: text(e, "plan"),
    asBuilt: /\/as-built\//.test(url),
    entry: { kind: text(e, "kind"), title: text(e, "title") },
  });
  return r.reference as string;
}

// the overlay

/** The lines phoropter gives a view: where its quote matched, or where a trace says it went. */
function linesOf(view: Item): { file?: string; start?: number; end?: number } {
  const m = items(view, "match")[0];
  if (m) return { start: Number(text(m, "startLine")), end: Number(text(m, "endLine")) };
  const t = items(view, "trace")[0];
  if (t) return { file: text(t, "file"), start: Number(text(t, "startLine")), end: Number(text(t, "endLine")) };
  return {};
}

export function targetOf(view: Item, entry?: string): ZoomTarget | undefined {
  const commit = all(view, "commit")[0];
  const sha = commit?.kind === "value" ? commit.value : undefined;
  const l = linesOf(view);
  const file = l.file ?? text(view, "file");
  return file && sha ? { file, commit: sha, start: l.start, end: l.end, entry } : undefined;
}

function Stops({ t }: { t: ZoomTarget }) {
  const ctx = usePageContext();
  const open = useZoomNav();
  const [path, id] = (t.entry ?? "").split("#");
  const page = useQuery({ ...pageQuery(ctx.site, path), enabled: !!id });
  const entry = page.data?.page.main ? items(page.data.page.main, "entry").find((e) => e.element.id === id) : undefined;
  const anchor = entry && items(entry, "anchor").find((a) =>
    text(a, "where")?.split(" ")[0] === t.file || items(a, "view").some((v) => text(v, "file") === t.file || linesOf(v).file === t.file)
  );
  const views = anchor ? items(anchor, "view") : [];
  if (!views.length) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-1 text-xs">
      <span className="text-stone-400">stops</span>
      {views.map((v, i) => {
        const vt = targetOf(v, t.entry);
        if (!vt) return null;
        const on = vt.commit === t.commit;
        return (
          <button
            key={i}
            type="button"
            onClick={() => open(vt, true)}
            className={`rounded px-2 py-0.5 ${on ? "bg-sky-700 text-white" : "bg-stone-700 text-stone-200 hover:bg-stone-600"}`}
          >
            {text(v, "role")} <code>{vt.commit.slice(0, 7)}</code>
            {text(v, "status") !== "found" && text(v, "status") !== "no-quote" && <span className="ml-1 opacity-70">({text(v, "status")})</span>}
          </button>
        );
      })}
    </div>
  );
}

function Margin({ t }: { t: ZoomTarget }) {
  const ctx = usePageContext();
  const page = useQuery(pageQuery(ctx.site, `files/${t.file}/`));
  const [error, setError] = useState<string | undefined>();
  const standing = page.data?.page.main ? items(page.data.page.main, "anchoredBy") : [];
  const urlOf = (e: Item) => {
    const u = all(e, "url")[0];
    return u?.kind === "value" ? sitePath(ctx, u.value) : "";
  };
  const when = (e: Item) => e.element.querySelector("time:not([itemprop])")?.getAttribute("datetime") ?? "";
  const ordered = standing.slice().sort((a, b) => when(a).localeCompare(when(b)));
  const pinned = ordered.find((e) => urlOf(e) === t.entry);
  const rest = ordered.filter((e) => e !== pinned);
  const row = (e: Item, isPinned: boolean) => (
    <li key={urlOf(e)} className={`space-y-0.5 rounded p-1.5 ${isPinned ? "bg-sky-900/60 ring-1 ring-sky-400" : ""}`}>
      <div className="text-[11px] uppercase tracking-wide text-stone-400">
        {text(e, "kind")} · {text(e, "plan")}{isPinned && " · you came in by"}
      </div>
      <div className="flex items-start gap-2">
        <HyperLink href={all(e, "url")[0]?.kind === "value" ? (all(e, "url")[0] as { value: string }).value : ""} className="flex-1 text-sm text-sky-200 hover:underline">
          {text(e, "title")}
        </HyperLink>
        <button
          type="button"
          className="shrink-0 rounded bg-stone-700 px-1.5 text-xs text-stone-200 hover:bg-stone-600"
          onClick={() =>
            referenceOf(e, urlOf(e)).then(
              (reference) =>
                take({
                  kind: "entry",
                  reference,
                  plan: reference.split(" › ")[0],
                  entryKind: text(e, "kind") ?? "",
                  title: text(e, "title") ?? "",
                }),
              (x) => setError(x.message),
            )}
        >
          take
        </button>
      </div>
    </li>
  );
  return (
    <aside className="space-y-2 overflow-y-auto p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
        Standing on this file ({standing.length})
      </p>
      {error && <p className="text-xs text-rose-300">{error}</p>}
      <ul className="space-y-1">
        {pinned && row(pinned, true)}
        {rest.map((e) => row(e, false))}
      </ul>
      <p className="text-[11px] text-stone-500">Listed in the order they landed; not yet set beside their own lines.</p>
    </aside>
  );
}

function FileText({ t }: { t: ZoomTarget }) {
  const code = useQuery({
    queryKey: ["code", t.file, t.commit],
    queryFn: () => post("/api/code", { path: t.file, commit: t.commit }) as Promise<{ text: string }>,
  });
  const [sel, setSel] = useState<{ a: number; b: number } | undefined>();
  const marked = useRef<HTMLDivElement>(null);
  useEffect(() => {
    marked.current?.scrollIntoView({ block: "center" });
  }, [code.data, t.start]);
  if (code.error) return <p className="p-4 text-sm text-rose-300">{(code.error as Error).message}</p>;
  if (!code.data) return <p className="p-4 text-sm text-stone-400">Reading {t.file} at {t.commit.slice(0, 7)}…</p>;
  const lines = code.data.text.replace(/\n$/, "").split("\n");
  const lo = sel ? Math.min(sel.a, sel.b) : 0, hi = sel ? Math.max(sel.a, sel.b) : 0;
  return (
    <div className="relative">
      {sel && (
        <div className="sticky top-0 z-10 flex items-center gap-2 bg-stone-800 px-3 py-1 text-xs text-stone-200">
          lines {lo}–{hi}
          <button
            type="button"
            className="rounded bg-sky-700 px-2 py-0.5 text-white hover:bg-sky-600"
            onClick={() => {
              take({ kind: "code", file: t.file, commit: t.commit, start: lo, end: hi });
              setSel(undefined);
            }}
          >
            take these lines
          </button>
          <button type="button" className="text-stone-400 hover:text-white" onClick={() => setSel(undefined)}>clear</button>
        </div>
      )}
      <pre className="code-view py-2 text-xs leading-5">
        {lines.map((line, i) => {
          const n = i + 1;
          const isMarked = !!t.start && n >= t.start && n <= (t.end ?? t.start);
          const isSel = sel && n >= lo && n <= hi;
          return (
            <div
              key={n}
              ref={n === t.start ? marked : undefined}
              className={isSel ? "bg-sky-500/30" : isMarked ? "bg-amber-500/25" : undefined}
            >
              <span
                className="line-number inline-block w-12 cursor-pointer select-none pr-3 text-right hover:text-white"
                title="Click to start a selection; shift-click to end it"
                onClick={(e) => setSel(e.shiftKey && sel ? { a: sel.a, b: n } : { a: n, b: n })}
              >
                {n}
              </span>
              {line}
            </div>
          );
        })}
      </pre>
    </div>
  );
}

function Cart({ onLeave }: { onLeave: () => void }) {
  const items_ = useCart();
  const ctx = usePageContext();
  const keys = useKeys();
  const client = useQueryClient();
  const { data: settings } = useSettings();
  const [name, setName] = useState("");
  const [status, setStatus] = useState<string | undefined>();
  // Any of the lenses, the open one or the last one used first, as "+ lens" offers them (chiffon).
  const lensesPage = useQuery(pageQuery(ctx.site, "lenses/"));
  const lenses = (lensesPage.data?.page.main ? items(lensesPage.data.page.main, "lens") : [])
    .map((l) => ({ title: text(l, "title") ?? "", file: text(l, "file") ?? "" }))
    .filter((l) => isLensFile(l.file));
  const [picked, setPicked] = useState<string | undefined>();
  const chosen = picked ?? keys.openLens ?? settings?.lastLens ?? lenses[0]?.file ?? "";
  if (!items_.length) {
    return (
      <p className="text-xs text-stone-400">
        {status ? <span className="mr-2 text-emerald-300">{status}</span> : null}
        Nothing taken. "take" an entry, or click line numbers to take lines.
      </p>
    );
  }
  const author = settings?.author ?? "someone";
  const date = new Date().toLocaleDateString("en-CA");
  const codeProse = items_.filter((i) => i.kind === "code").map((c) => `Code (${author}, ${date}): ${codeLine(c as Extract<CartItem, { kind: "code" }>)}`);
  const into = async (file: string) => {
    for (const i of items_) {
      if (i.kind !== "entry") continue;
      await post("/api/lenses", { action: "append", lens: { file }, plan: i.plan, entry: { kind: i.entryKind, title: i.title } });
    }
    if (codeProse.length) {
      const r = await post("/api/lenses", { action: "read", file });
      await post("/api/lenses", { action: "save", file, sha256: r.sha256, text: `${r.text.replace(/\n+$/, "")}\n\n${codeProse.join("\n\n")}\n` });
    }
    client.invalidateQueries({ queryKey: ["page", ctx.site] });
    setCart([]);
    setStatus(`Into ${file}.`);
  };
  const copy = async () => {
    const said = items_.map((i) => i.kind === "entry" ? `- ${span(i.reference)}` : `- ${codeLine(i)}`).join("\n");
    await navigator.clipboard.writeText(`From exploring the code:\n${said}`).catch(() => {});
    setStatus("Copied for Claude.");
  };
  return (
    <div className="space-y-2">
      <ul className="space-y-0.5 text-xs text-stone-200">
        {items_.map((i, n) => (
          <li key={n} className="flex items-baseline gap-2">
            <span className="text-stone-500">{i.kind === "entry" ? "entry" : "code"}</span>
            <code className="flex-1 truncate">{i.kind === "entry" ? i.reference : codeLine(i)}</code>
            <button type="button" className="text-stone-500 hover:text-white" onClick={() => setCart(items_.filter((_, m) => m !== n))}>×</button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="a new lens's name"
          className="rounded border border-stone-600 bg-stone-800 px-1.5 py-0.5 text-stone-100"
        />
        <button
          type="button"
          disabled={!name.trim()}
          className="rounded bg-sky-700 px-2 py-0.5 text-white hover:bg-sky-600 disabled:opacity-40"
          onClick={async () => {
            try {
              const lenses = await client.fetchQuery(pageQuery(ctx.site, "lenses/"));
              const firstCommit = lenses.page.main ? text(lenses.page.main, "firstCommit") : undefined;
              const created = await post("/api/lenses", { action: "create", name, intro: "Taken while exploring the code.", firstCommit });
              await into(created.file);
            } catch (e) {
              setStatus((e as Error).message);
            }
          }}
        >
          make a lens
        </button>
        {lenses.length > 0 && (
          <span className="flex items-center gap-1">
            <select
              value={chosen}
              onChange={(e) => setPicked(e.target.value)}
              className="max-w-[16rem] rounded border border-stone-600 bg-stone-800 px-1 py-0.5 text-stone-100"
            >
              {lenses.map((l) => <option key={l.file} value={l.file}>{l.title}</option>)}
            </select>
            <button
              type="button"
              className="rounded bg-stone-700 px-2 py-0.5 text-stone-100 hover:bg-stone-600"
              onClick={() => into(chosen).catch((e) => setStatus(e.message))}
            >
              add to this lens
            </button>
          </span>
        )}
        <button type="button" className="rounded bg-stone-700 px-2 py-0.5 text-stone-100 hover:bg-stone-600" onClick={copy}>
          copy for Claude
        </button>
        <button type="button" className="text-stone-400 hover:text-white" onClick={() => setCart([])}>empty</button>
        <button type="button" className="text-stone-400 hover:text-white" onClick={onLeave}>leave</button>
      </div>
      {status && <p className="text-xs text-emerald-300">{status}</p>}
    </div>
  );
}

/** The overlay, when the address says to show one. Esc or "leave" closes it. */
export function Zoom() {
  const location = useLocation();
  const t = readZoom(location.searchStr);
  const nav = useZoomNav();
  const leave = () => nav(undefined);
  useEffect(() => {
    if (!t) return;
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (e.key === "Escape" && !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        leave();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });
  if (!t) return null;
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-stone-950/85 p-4 backdrop-blur-sm" data-zoom>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-sky-500/50 bg-stone-900 text-stone-100 shadow-2xl">
        <header className="flex flex-wrap items-baseline gap-3 border-b border-stone-700 px-4 py-2">
          <span className="rounded bg-sky-500/20 px-1.5 text-xs font-semibold uppercase tracking-wide text-sky-300">exploring</span>
          <code className="text-sm">{t.file}</code>
          <code className="text-xs text-stone-400">@{t.commit.slice(0, 7)}</code>
          <span className="text-xs text-stone-500">the app's reading of git, nobody's claim</span>
          <button type="button" className="ml-auto text-xs text-stone-400 hover:text-white" onClick={leave}>leave (esc)</button>
        </header>
        <div className="border-b border-stone-800 px-4 py-1.5"><Stops t={t} /></div>
        <div className="grid min-h-0 flex-1 grid-cols-[1fr_20rem]">
          <div className="min-h-0 overflow-auto"><FileText t={t} /></div>
          <div className="min-h-0 border-l border-stone-700"><Margin t={t} /></div>
        </div>
        <footer className="border-t border-stone-700 px-4 py-2">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-stone-400">Bringing back</p>
          <Cart onLeave={leave} />
        </footer>
      </div>
    </div>
  );
}
