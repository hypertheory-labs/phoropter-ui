// The home is the session (matelasse, revisiting corduroy). With no focus, one question:
// what do you want to work on? With one, panel 1 is the focus lens, always, with the draft
// leading it when one is up and the views that meet it under it; links followed open
// panels to the right, Andy Matuschak's way, the trail kept in the address. Everything
// else is the library, the explorer grown (panel 0).

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useRouter } from "@tanstack/react-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { pageQuery } from "../app/api.ts";
import { HyperLink, PageContext, PanelContext, usePageContext } from "../app/links.tsx";
import { contextFor, PageBody } from "../app/PageView.tsx";
import { useKeys } from "../app/keys.tsx";
import { all, has, type Item, items, text } from "../microdata/microdata.ts";
import { type Resolved, resolvePath, useResolution } from "../lens/resolve.ts";
import { GenericItem } from "./generic.tsx";
import { lensFileAt, lensPath, LensView, NewLens, post, useLensList, useLensText } from "./lenses.tsx";
import { register, type RendererProps } from "./registry.tsx";
import { CopyAction } from "./copy.tsx";

const button = "rounded border border-stone-300 bg-white px-2 py-0.5 text-xs text-stone-600 hover:bg-stone-100";
const primary = "rounded bg-stone-800 px-2 py-0.5 text-xs text-white hover:bg-stone-700 disabled:opacity-50";
const heading = "text-xs font-semibold uppercase tracking-wide text-stone-500";

/** A panel's width, and how much of a covered one still shows: its spine. */
const panelWidth = 640;
const spine = 40;

// the focus

/** A new focus is a new session: the panels close, and the home opens on it (Jeff). */
export function useSetFocus() {
  const client = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async (file: string | null) => (await post({ action: "focus", file })).file as string | null,
    onSuccess: (file) => {
      client.setQueryData(["focus"], file);
      client.invalidateQueries({ queryKey: ["page", "local"] });
      router.navigate({ href: "/s/local/" });
    },
  });
}

// no session yet

function Start() {
  const keys = useKeys();
  const client = useQueryClient();
  const [name, setName] = useState("");
  const [direction, setDirection] = useState("");
  const begin = useMutation({
    mutationFn: async () => {
      const created = await post({ action: "create", name, intro: direction });
      await post({ action: "focus", file: created.file });
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["focus"] });
      client.invalidateQueries({ queryKey: ["page", "local"] });
    },
  });
  return (
    <form
      className="mx-auto mt-16 max-w-2xl space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) begin.mutate();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && name.trim()) begin.mutate();
      }}
    >
      <h1 className="text-2xl font-semibold">What do you want to work on?</h1>
      <textarea
        autoFocus
        value={direction}
        onChange={(e) => setDirection(e.target.value)}
        rows={3}
        placeholder="Where we're heading, in a sentence or two: “here's where I'd like to head today”."
        className="w-full rounded border border-stone-300 bg-white p-2"
      />
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="A short name for the session's lens"
        className="w-full rounded border border-stone-300 bg-white px-2 py-1"
      />
      {begin.error && <p className="text-xs text-rose-700">{begin.error.message}</p>}
      <div className="flex items-center gap-3">
        <button type="submit" className={primary} disabled={begin.isPending || !name.trim()}>Start the session</button>
        <span className="text-sm text-stone-500">
          or pick a lens in the{" "}
          <button type="button" className="text-sky-800 underline" onClick={() => keys.setExplorerOpen(true)}>library</button>
          {" "}(<kbd>space e</kbd>)
        </span>
      </div>
    </form>
  );
}

// the draft, leading panel 1

function DraftCard({ draft }: { draft: Item }) {
  const prompts = items(draft, "prompt");
  const open = prompts.filter((p) => !has(p, "answer")).length;
  const notes = items(draft, "annotation").length;
  return (
    <section className="space-y-1 rounded-lg border border-amber-300 bg-amber-50/50 p-3">
      <p className={heading}>The draft: the agent's proposal, answering the session</p>
      <HyperLink href="draft/" className="block text-lg font-semibold text-sky-800 hover:underline">
        {text(draft, "title")}
      </HyperLink>
      <p className="text-sm text-stone-600">
        {prompts.length === 0 ? "No prompts" : open === 0 ? "Every prompt answered" : `${open} of ${prompts.length} prompts open`}
        {" · "}
        {notes === 0 ? "no notes yet" : `${notes} ${notes === 1 ? "note" : "notes"} from you`}
      </p>
    </section>
  );
}

// the views that meet the lens

interface Meeting {
  href: string;
  title: string;
  sentence: string;
  since?: string;
  why: string[];
}

/**
 * Every view whose evidence shares an entry or a file with the lens's items, one step,
 * saying which. Read from the views' own pages; nothing inferred past what they say.
 */
function useMeetings(site: string, resolved: Resolved[]): { meetings: Meeting[]; pending: boolean } {
  const list = useQuery(pageQuery(site, "snapshots/"));
  const home = useQuery(pageQuery(site, ""));
  const paths = list.data?.page.main
    ? items(list.data.page.main, "snapshot").map((v) => resolvePath("snapshots/", text(v, "url") ?? ""))
    : [];
  const pages = useQueries({ queries: paths.map((p) => pageQuery(site, p)) });

  const entries = new Map<string, string>();
  const files = new Map<string, string>();
  const viewsHeld = new Set<string>();
  for (const r of resolved) {
    if (r.kind === "entry") {
      entries.set(r.href.slice(1), `${r.plan}'s "${r.title}"`);
      for (const f of r.files) files.set(f, f.replace(/^files\//, "").replace(/\/$/, ""));
    }
    if (r.kind === "code") files.set(`files/${r.file}/`, r.file);
    if (r.kind === "view") viewsHeld.add(r.href.slice(1));
  }
  const since = new Map(
    (home.data?.page.main ? items(home.data.page.main, "snapshot") : []).map((v) => [resolvePath("", text(v, "url") ?? ""), text(v, "sinceCount")]),
  );
  const meetings: Meeting[] = [];
  paths.forEach((path, i) => {
    const main = pages[i]?.data?.page.main;
    if (!main) return;
    const why = new Set<string>();
    if (viewsHeld.has(path)) why.add("it's in the lens");
    for (const ev of items(main, "evidence")) {
      for (const a of items(ev, "anchor")) {
        const target = text(a, "target");
        if (target) {
          const at = resolvePath(path, target);
          if (entries.has(at)) why.add(`both hold ${entries.get(at)}`);
        }
        const place = text(a, "place");
        if (place && files.has(resolvePath(path, place))) why.add(`both reach ${files.get(resolvePath(path, place))}`);
      }
      for (const v of all(ev, "reaches")) {
        if (v.kind !== "value") continue;
        const at = resolvePath(path, v.value);
        if (files.has(at)) why.add(`both reach ${files.get(at)}`);
      }
    }
    if (why.size) {
      meetings.push({
        href: `/${path}`,
        title: text(main, "title") ?? path,
        sentence: text(main, "snapshotView") ?? "",
        since: since.get(path),
        why: [...why],
      });
    }
  });
  return { meetings, pending: list.isPending || pages.some((p) => p.isPending) };
}

function MeetingViews({ file }: { file: string }) {
  const ctx = usePageContext();
  const lens = useLensText(file).data?.lens;
  const resolution = useResolution(ctx.site, lens?.items.map((i) => i.reference) ?? []);
  const { meetings, pending } = useMeetings(ctx.site, [...resolution.values()]);
  return (
    <section className="space-y-2 border-t border-stone-200 pt-3">
      <p className={heading}>Views this session meets</p>
      {pending && <p className="text-sm text-stone-400">Reading the views…</p>}
      {!pending && meetings.length === 0 && (
        <p className="text-sm text-stone-500">
          None: no view's evidence shares an entry or a file with this lens. Worth knowing, if it's heading somewhere no view
          has been taken.
        </p>
      )}
      <ul className="space-y-2">
        {meetings.map((m) => (
          <li key={m.href} className="text-sm">
            <HyperLink href={m.href} className="font-medium text-sky-800 hover:underline">{m.title}</HyperLink>
            {m.since && m.since !== "0" && (
              <span className="ml-2 rounded bg-amber-100 px-1 text-xs text-amber-900">{m.since} landed since</span>
            )}
            <p className="text-stone-600">{m.sentence}</p>
            <p className="text-xs text-stone-400">{m.why.join("; ")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

// panels

/**
 * The panels to the right of panel 1, from the address: `p`, a list of the pages' paths
 * on the site, as the router writes a list (JSON) and reads it back.
 */
export function stackFrom(search: unknown): string[] {
  const p = (search as { p?: unknown } | undefined)?.p;
  return Array.isArray(p) ? p.filter((x): x is string => typeof x === "string") : typeof p === "string" ? [p] : [];
}

/** The session's address with these panels open. */
export function stackHref(pathname: string, stack: string[]): string {
  return stack.length ? `${pathname}?p=${encodeURIComponent(JSON.stringify(stack))}` : pathname;
}

function useStack(): [string[], (next: string[]) => void] {
  const router = useRouter();
  const location = useLocation();
  const stack = stackFrom(location.search);
  return [stack, (next) => router.navigate({ href: stackHref(location.pathname, next) })];
}

/** One page of the site, drawn in a panel, its links opening panels past it. */
function PanelPage({ site, path }: { site: string; path: string }) {
  const [where, hash] = path.split("#");
  const [page, search] = where.split("?");
  const lensFile = lensFileAt(page);
  const q = useQuery({ ...pageQuery(site, page), enabled: !lensFile });
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hash || !q.data) return;
    // Scroll the panel only: scrollIntoView would slide the row of panels too.
    const el = ref.current?.querySelector(`[id="${CSS.escape(decodeURIComponent(hash))}"]`);
    const panel = el?.closest("[data-panel-scroll]");
    if (el && panel) panel.scrollTop += el.getBoundingClientRect().top - panel.getBoundingClientRect().top - 40;
  }, [q.data, hash]);
  if (lensFile) return <LensView file={lensFile} compact />;
  if (q.isPending) return <p className="text-sm text-stone-500">Reading {page}…</p>;
  if (q.isError) return <p className="text-sm text-rose-700">Couldn't read {page}: {q.error.message}</p>;
  return (
    <PageContext.Provider value={contextFor(site, page, q.data.page, true, search ? `?${search}` : "")}>
      <div ref={ref} className="space-y-4">
        <PageBody page={q.data.page} />
      </div>
    </PageContext.Provider>
  );
}

/** A panel's title, for its spine and the trail: the page's own, read from the cache. */
function usePanelTitles(site: string, stack: string[]): string[] {
  const pages = useQueries({
    queries: stack.map((p) => ({ ...pageQuery(site, p.split("#")[0].split("?")[0]), enabled: !lensFileAt(p) })),
  });
  return stack.map((p, i) => {
    const main = pages[i]?.data?.page.main;
    // A page's title, or a file page's file: never the address, with its query.
    const title = main && (text(main, "title") || text(main, "file"));
    return title || p.split("?")[0].replace(/\/$/, "");
  });
}

function Panel({ index, title, collapsed, onSpine, onClose, children, tools }: {
  index: number;
  title: string;
  collapsed: boolean;
  onSpine: () => void;
  onClose?: () => void;
  children: ReactNode;
  tools?: ReactNode;
}) {
  return (
    <section
      style={{ left: index * spine, width: panelWidth }}
      className="sticky flex h-full shrink-0 flex-col overflow-hidden border-l border-stone-300 bg-stone-50 shadow-[-6px_0_12px_-8px_rgba(0,0,0,0.25)]"
      data-panel={index}
    >
      {collapsed && (
        <button
          type="button"
          onClick={onSpine}
          className="absolute inset-y-0 left-0 z-10 w-10 border-r border-stone-200 bg-stone-100 text-left hover:bg-stone-200"
          title={title}
        >
          <span className="block origin-top-left translate-x-7 translate-y-3 rotate-90 whitespace-nowrap text-xs text-stone-600">
            {title}
          </span>
        </button>
      )}
      <div className="flex items-baseline gap-2 border-b border-stone-200 bg-stone-100 px-4 py-1 text-xs text-stone-500">
        <span className="truncate">{title}</span>
        <span className="ml-auto flex shrink-0 gap-2">
          {tools}
          {onClose && <button type="button" className="hover:text-stone-900" onClick={onClose} title="Close this panel and those past it">×</button>}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4" data-panel-scroll>{children}</div>
    </section>
  );
}

function Panels({ focus, draft }: { focus: string; draft?: Item }) {
  const ctx = usePageContext();
  const [stack, setStack] = useStack();
  const titles = usePanelTitles(ctx.site, stack);
  const lens = useLensText(focus).data?.lens;
  const scroller = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(0);
  const lensTitle = lens?.title ?? focus;

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
  }, [stack.length]);

  // Panel i is covered by the next once that one has slid over all but its spine.
  const collapsed = (i: number) => i < stack.length && scrolled >= (i + 1) * (panelWidth - spine) - 1;
  const show = (i: number) => scroller.current?.scrollTo({ left: Math.max(0, i * (panelWidth - spine)), behavior: "smooth" });
  const openFrom = (i: number) => (path: string) => setStack([...stack.slice(0, i), path]);
  const trail = [...titles].reverse();
  const handOff = stack.length
    ? `Looking at ${trail[0]}${trail.length > 1 ? `, via ${trail.slice(1).join(", via ")}` : ""}, for the session "${lensTitle}" (\`${focus}\`).`
    : undefined;

  return (
    <div
      ref={scroller}
      onScroll={(e) => setScrolled(e.currentTarget.scrollLeft)}
      className="-mx-6 -mb-6 flex h-[calc(100vh-7.5rem)] overflow-x-auto overflow-y-hidden border-t border-stone-200"
    >
      <Panel index={0} title={`Session: ${lensTitle}`} collapsed={collapsed(0)} onSpine={() => show(0)}>
        <PanelContext.Provider value={{ open: openFrom(0) }}>
          <div className="space-y-4">
            {draft && <DraftCard draft={draft} />}
            <LensView file={focus} compact />
            <MeetingViews file={focus} />
          </div>
        </PanelContext.Provider>
      </Panel>
      {stack.map((path, i) => (
        <Panel
          key={`${i}:${path}`}
          index={i + 1}
          title={titles[i]}
          collapsed={collapsed(i + 1)}
          onSpine={() => show(i + 1)}
          onClose={() => setStack(stack.slice(0, i))}
          tools={
            <>
              {i === stack.length - 1 && handOff && <CopyAction fixed={handOff} label="copy the trail" />}
              <HyperLink href={`/${path}`} className="hover:text-stone-900">as a page</HyperLink>
            </>
          }
        >
          <PanelContext.Provider value={{ open: openFrom(i + 1) }}>
            <PanelPage site={ctx.site} path={path} />
          </PanelContext.Provider>
        </Panel>
      ))}
      {/* Room past the last panel, so it can slide fully into view. */}
      <div className="shrink-0" style={{ width: spine }} />
    </div>
  );
}

// the home

function Session({ item }: RendererProps) {
  const ctx = usePageContext();
  const list = useLensList();
  const draft = useQuery({ ...pageQuery(ctx.site, "draft/"), retry: false, enabled: !!ctx.local });
  if (!ctx.local) return <GenericItem item={item} />;
  if (list.isPending) return <p className="text-sm text-stone-500">Reading your lenses…</p>;
  const focus = list.data?.focus;
  const draftItem = draft.data && draft.data.status < 400 && draft.data.page.kind === "draft" ? draft.data.page.main : undefined;
  if (!focus) return <Start />;
  return <Panels focus={focus} draft={draftItem} />;
}

register("page:home", { id: "session", label: "the session", component: Session });

// every lens, at `lenses/`: the app's own list now

export function LensIndex() {
  const list = useLensList();
  const setFocus = useSetFocus();
  return (
    <div className="max-w-3xl space-y-3 p-6">
      <h1 className="text-2xl font-semibold">Lenses</h1>
      <p className="text-sm text-stone-500">
        From <code>drafts/lenses/</code>, last touched first. One is the focus: the session.
      </p>
      <ul className="space-y-2">
        {(list.data?.lenses ?? []).map((l) => (
          <li key={l.file} className={`rounded p-2 ${l.file === list.data?.focus ? "bg-amber-50 ring-1 ring-amber-300" : ""}`}>
            <div className="flex flex-wrap items-baseline gap-2">
              <HyperLink href={`/${lensPath(l.file)}`} className="font-medium text-sky-800 hover:underline">{l.title}</HyperLink>
              <span className="text-xs text-stone-500">{l.count} items</span>
              {l.waiting && <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-900">notes waiting</span>}
              {l.file === list.data?.focus
                ? <span className="rounded bg-amber-200 px-1.5 text-xs font-semibold text-amber-900">focus</span>
                : <button type="button" className={button} onClick={() => setFocus.mutate(l.file)}>make this the focus</button>}
            </div>
            {l.direction && <p className="line-clamp-2 text-sm text-stone-600">{l.direction}</p>}
          </li>
        ))}
      </ul>
      {setFocus.error && <p className="text-xs text-rose-700">{setFocus.error.message}</p>}
      <NewLens />
    </div>
  );
}
