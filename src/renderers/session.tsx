// The home is the session (matelasse, revisiting corduroy). With no focus, one question:
// what do you want to work on? With one, panel 1 is the focus lens, always, with the draft
// leading it when one is up and the views that meet it under it; links followed open
// panels to the right, Andy Matuschak's way, the trail kept in the address. Everything
// else is the library, the explorer grown (panel 0).

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useRouter } from "@tanstack/react-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { pageQuery } from "../app/api.ts";
import { HyperLink, PageContext, PanelContext, usePageContext } from "../app/links.tsx";
import { contextFor, PageBody } from "../app/PageView.tsx";
import { useKeys } from "../app/keys.tsx";
import { all, has, type Item, items, text } from "../microdata/microdata.ts";
import { resolvePath } from "../lens/resolve.ts";
import { GenericItem } from "./generic.tsx";
import {
  lensFileAt,
  LensItemPanel,
  LensOutline,
  lensPath,
  LensView,
  kindStyle,
  NewLens,
  OutlineRow,
  smallChip,
  parseItemPanel,
  parseTouchesPanel,
  post,
  TouchesPanel,
  useLensList,
  useLensText,
} from "./lenses.tsx";
import { register, type RendererProps } from "./registry.tsx";
import { CopyAction } from "./copy.tsx";
import { bodyOf, BodyPart } from "./phoropter.tsx";
import { ItemView } from "./registry.tsx";
import { SafeHtml } from "../app/SafeHtml.tsx";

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

// the draft (tussah): with one up, panel 1 is its outline, each entry answered to the right

/** A draft entry's panel address: `@draft/<entry id>`. */
const draftEntryPath = (id: string) => `@draft/${id}`;
const parseDraftEntry = (path: string) => /^@draft\/(.+)$/.exec(path)?.[1];

interface DraftLine {
  entry: Item;
  prompts: Item[];
  notes: number;
}

/** The draft's entries, each with the prompts after it and how many notes quote it. */
function draftLines(draft: Item): { lines: DraftLine[]; wholePrompts: Item[]; wholeNotes: number } {
  const lines: DraftLine[] = [];
  const wholePrompts: Item[] = [];
  let wholeNotes = 0;
  for (const v of bodyOf(draft)) {
    const last = lines[lines.length - 1];
    if (v.name === "entry") lines.push({ entry: v.item, prompts: [], notes: 0 });
    else if (v.name === "prompt") (last ? last.prompts : wholePrompts).push(v.item);
    else if (last) last.notes++;
    else wholeNotes++;
  }
  return { lines, wholePrompts, wholeNotes };
}

function promptsSaid(prompts: Item[]): string {
  if (!prompts.length) return "";
  const open = prompts.filter((p) => !has(p, "answer")).length;
  return open ? `${open} ${open === 1 ? "prompt" : "prompts"} open` : "answered";
}

function DraftOutline({ draft, focus, focusTitle }: { draft: Item; focus: string; focusTitle: string }) {
  const { lines, wholePrompts, wholeNotes } = draftLines(draft);
  const intro = all(draft, "intro")[0];
  return (
    <div className="space-y-4">
      <p className={heading}>The draft: the agent's proposal, waiting on you</p>
      <ul>
        <OutlineRow to="draft/">
          <span className="text-xl font-semibold">{text(draft, "title")}</span>
          {(wholePrompts.length > 0 || wholeNotes > 0) && (
            <span className="ml-2 text-xs text-stone-500">
              {[promptsSaid(wholePrompts), wholeNotes ? `${wholeNotes} on the whole` : ""].filter(Boolean).join(" · ")}
            </span>
          )}
        </OutlineRow>
      </ul>
      {intro && <SafeHtml element={intro.element} className="line-clamp-4 text-stone-700" />}
      <ul className="text-sm">
        {lines.map(({ entry, prompts, notes }) => {
          const kind = text(entry, "kind") ?? "";
          const said = [promptsSaid(prompts), notes ? `${notes} ${notes === 1 ? "note" : "notes"}` : ""].filter(Boolean).join(" · ");
          return (
            <OutlineRow
              key={entry.element.id}
              to={draftEntryPath(entry.element.id)}
              chip={smallChip(kind, kindStyle[kind] ?? "bg-stone-100")}
              hint={said}
            >
              {text(entry, "title")}
            </OutlineRow>
          );
        })}
      </ul>
      <div className="border-t border-stone-200 pt-2 text-sm">
        <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wide text-stone-500">Answering the session</p>
        <ul>
          <OutlineRow to={lensPath(focus)}>{focusTitle}</OutlineRow>
        </ul>
      </div>
    </div>
  );
}

/** One entry of the draft, answered: the entry, its prompts and the notes on it, as the draft's page draws them. */
function DraftEntryPanel({ site, id }: { site: string; id: string }) {
  const q = useQuery({ ...pageQuery(site, "draft/"), retry: false });
  if (q.isPending) return <p className="text-sm text-stone-500">Reading the draft…</p>;
  const page = q.data?.page;
  if (!page?.main || page.kind !== "draft") return <p className="text-sm text-stone-500">There's no draft now.</p>;
  const body = bodyOf(page.main);
  const at = body.findIndex((v) => v.name === "entry" && v.item.element.id === id);
  if (at < 0) return <p className="text-sm text-rose-700">That entry isn't in the draft anymore.</p>;
  const end = body.findIndex((v, i) => i > at && v.name === "entry");
  const part = body.slice(at, end < 0 ? body.length : end);
  return (
    <PageContext.Provider value={contextFor(site, "draft/", page, true)}>
      <div className="space-y-3">
        <p className="text-xs text-stone-500">
          In the draft, <HyperLink href="/draft/" className="text-sky-800 hover:underline">{text(page.main, "title")}</HyperLink>:
        </p>
        {part.map((v, i) => <BodyPart key={i} v={v} />)}
      </div>
    </PageContext.Provider>
  );
}

// the held look (tussah): while shift is held, what a link names, over the panels; let go and it's gone

/** The link a look is of: the one under the pointer, else the first link of the entry under the cursor. */
function lookTarget(pointer: { x: number; y: number } | undefined): HTMLAnchorElement | undefined {
  const under = pointer && document.elementFromPoint(pointer.x, pointer.y)?.closest<HTMLAnchorElement>("a[href]");
  if (under) return under;
  return document.querySelector<HTMLAnchorElement>(".key-cursor a[href]") ?? undefined;
}

function useHeldLook(site: string): string | undefined {
  const [looking, setLooking] = useState<string | undefined>();
  const pointer = useRef<{ x: number; y: number } | undefined>(undefined);
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY };
    };
    const onDown = (e: KeyboardEvent) => {
      if (e.key !== "Shift" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = document.activeElement;
      // A capital letter in a note is never a look.
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el as HTMLElement | null)?.isContentEditable) return;
      if (document.querySelector("[data-zoom]")) return;
      const a = lookTarget(pointer.current);
      const href = a?.getAttribute("href") ?? "";
      const onSite = `/s/${site}/`;
      if (href.startsWith(onSite)) setLooking(href.slice(onSite.length));
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === "Shift") setLooking(undefined);
    };
    const away = () => setLooking(undefined);
    addEventListener("mousemove", onMove);
    addEventListener("keydown", onDown);
    addEventListener("keyup", onUp);
    addEventListener("blur", away);
    return () => {
      removeEventListener("mousemove", onMove);
      removeEventListener("keydown", onDown);
      removeEventListener("keyup", onUp);
      removeEventListener("blur", away);
    };
  }, [site]);
  return looking;
}

/** What a look shows: the page, scrolled to what the link names; shift+a brings it into the session. */
function Look({ site, path, focus }: { site: string; path: string; focus: string }) {
  const client = useQueryClient();
  const [said, setSaid] = useState<string | undefined>();
  const [where, hash] = path.split("#");
  const page = where.split("?")[0];
  const q = useQuery(pageQuery(site, page));
  const main = q.data?.page.main;
  const entry = main && hash ? items(main, "entry").find((e) => e.element.id === decodeURIComponent(hash)) : undefined;
  // What a lens line would name: an entry of a plan, a whole plan, a view, a file.
  const kind = q.data?.page.kind;
  const bring = main && (kind === "plan" || kind === "asBuilt")
    ? { plan: text(main, "file"), entry: entry ? { kind: text(entry, "kind") ?? "", title: text(entry, "title") ?? "" } : undefined }
    : main && text(main, "file")
    ? { reference: text(main, "file") }
    : undefined;
  useEffect(() => {
    if (!bring) return;
    const onKey = async (e: KeyboardEvent) => {
      if (e.key !== "A" || !e.shiftKey || e.repeat) return;
      e.preventDefault();
      try {
        const r = await post({ action: "append", lens: { file: focus }, ...bring });
        client.invalidateQueries({ queryKey: ["page", "local"] });
        setSaid(r.added ? "Brought into the session." : "Already in the session.");
      } catch (err) {
        setSaid((err as Error).message);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 top-10 z-30 flex justify-center bg-stone-900/20 p-6" data-look>
      <div className="w-[44rem] max-w-full overflow-hidden rounded-lg border border-sky-300 bg-white shadow-2xl">
        <p className="flex items-baseline gap-2 border-b border-sky-200 bg-sky-50 px-4 py-1 text-xs text-sky-900">
          <span className="font-semibold">looking</span>
          <span className="truncate">{path}</span>
          <span className="ml-auto shrink-0">{said ?? (bring ? "shift+a brings it into the session · let go of shift to put it away" : "let go of shift to put it away")}</span>
        </p>
        <div className="max-h-full overflow-hidden p-4">
          {!main && <p className="text-sm text-stone-500">Reading…</p>}
          {main && q.data && (
            <PageContext.Provider value={contextFor(site, page, q.data.page, true)}>
              {entry ? <ItemView name="entry" item={entry} /> : <PageBody page={q.data.page} />}
            </PageContext.Provider>
          )}
        </div>
      </div>
    </div>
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
  const lensItem = parseItemPanel(path);
  const touches = parseTouchesPanel(path);
  const draftEntry = parseDraftEntry(path);
  const q = useQuery({ ...pageQuery(site, page), enabled: !lensFile && !lensItem && !touches && !draftEntry });
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!hash || !q.data) return;
    // Scroll the panel only: scrollIntoView would slide the row of panels too.
    const el = ref.current?.querySelector(`[id="${CSS.escape(decodeURIComponent(hash))}"]`);
    const panel = el?.closest("[data-panel-scroll]");
    if (el && panel) panel.scrollTop += el.getBoundingClientRect().top - panel.getBoundingClientRect().top - 40;
  }, [q.data, hash]);
  if (draftEntry) return <DraftEntryPanel site={site} id={draftEntry} />;
  if (lensItem) return <LensItemPanel {...lensItem} />;
  if (touches) return <TouchesPanel file={touches} />;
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
  const draft = useQuery({ ...pageQuery(site, "draft/"), retry: false, enabled: stack.some((p) => !!parseDraftEntry(p)) });
  const pages = useQueries({
    queries: stack.map((p) => ({ ...pageQuery(site, p.split("#")[0].split("?")[0]), enabled: !lensFileAt(p) && !p.startsWith("@") })),
  });
  return stack.map((p, i) => {
    const item = parseItemPanel(p);
    if (item) return item.reference;
    if (parseTouchesPanel(p)) return "Also touches";
    const id = parseDraftEntry(p);
    if (id) {
      const e = draft.data?.page.main && items(draft.data.page.main, "entry").find((e) => e.element.id === id);
      return e ? `Draft: ${text(e, "title")}` : "Draft entry";
    }
    if (lensFileAt(p)) return `The lens, whole: ${p.replace(/^lenses\//, "").replace(/\/$/, "")}`;
    const main = pages[i]?.data?.page.main;
    // A page's title, or a file page's file: never the address, with its query.
    const title = main && (text(main, "title") || text(main, "file"));
    return title || p.split("?")[0].replace(/\/$/, "");
  });
}

function Panel({ index, title, collapsed, current, onFocus, onSpine, onClose, children, tools }: {
  index: number;
  title: string;
  collapsed: boolean;
  /** The panel keys act in. */
  current: boolean;
  onFocus: () => void;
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
      data-panel-current={current ? "" : undefined}
      onMouseDown={onFocus}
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
      <div
        className={`flex items-baseline gap-2 border-b px-4 py-1 text-xs ${
          current ? "border-sky-300 bg-sky-100 text-sky-900" : "border-stone-200 bg-stone-100 text-stone-500"
        }`}
      >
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
  const keys = useKeys();
  // The panel keys act in: the newest, when one opens (Niri: focus follows the new column).
  const [current, setCurrent] = useState(stack.length);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    setCurrent(stack.length);
  }, [stack.length]);

  // Panel i is covered by the next once that one has slid over all but its spine.
  const collapsed = (i: number) => i < stack.length && scrolled >= (i + 1) * (panelWidth - spine) - 1;
  const show = (i: number) => scroller.current?.scrollTo({ left: Math.max(0, i * (panelWidth - spine)), behavior: "smooth" });
  const openFrom = (i: number) => (path: string) => {
    setStack([...stack.slice(0, i), path]);
    setCurrent(i + 1);
  };
  const last = stack.length;
  const reveal = (i: number) => {
    const el = scroller.current;
    if (!el) return;
    // Bring panel i fully into view, as little scrolling as it takes.
    const left = i * (panelWidth - spine);
    const right = (i + 1) * panelWidth - el.clientWidth + spine;
    if (el.scrollLeft > left) el.scrollTo({ left, behavior: "smooth" });
    else if (el.scrollLeft < right) el.scrollTo({ left: right, behavior: "smooth" });
  };
  useEffect(() => {
    keys.setPanels({
      move: (d) => {
        const next = Math.max(0, Math.min(last, current + d));
        setCurrent(next);
        reveal(next);
      },
      close: () => {
        if (current === 0) return false;
        setStack(stack.slice(0, current - 1));
        setCurrent(current - 1);
        return true;
      },
    });
    return () => keys.setPanels(undefined);
  });
  const trail = [...titles].reverse();
  const handOff = stack.length
    ? `Looking at ${trail[0]}${trail.length > 1 ? `, via ${trail.slice(1).join(", via ")}` : ""}, for the session "${lensTitle}" (\`${focus}\`).`
    : undefined;

  const first = draft ? `Draft: ${text(draft, "title")}` : `Session: ${lensTitle}`;
  const crumbs = [first, ...titles];
  const looking = useHeldLook(ctx.site);
  return (
    <div className="-mx-6 flex h-[calc(100vh-2.6rem)] flex-col">
    {/* The trail, always: how you got here, and the hand-off for the chat. */}
    <nav className="flex items-baseline gap-1 overflow-x-auto whitespace-nowrap border-b border-stone-200 bg-stone-100 px-3 py-1 text-xs text-stone-500">
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-baseline gap-1">
          {i > 0 && <span className="text-stone-300">›</span>}
          <button
            type="button"
            onClick={() => show(i)}
            className={`max-w-[22rem] truncate hover:text-stone-900 ${i === crumbs.length - 1 ? "font-medium text-stone-800" : ""}`}
            title={c}
          >
            {c}
          </button>
        </span>
      ))}
      {handOff && <span className="ml-auto pl-3"><CopyAction fixed={handOff} label="copy the trail" /></span>}
    </nav>
    <div
      ref={scroller}
      onScroll={(e) => setScrolled(e.currentTarget.scrollLeft)}
      className="flex min-h-0 flex-1 overflow-x-auto overflow-y-hidden"
    >
      <Panel
        index={0}
        title={first}
        collapsed={collapsed(0)}
        current={current === 0}
        onFocus={() => setCurrent(0)}
        onSpine={() => show(0)}
      >
        <PanelContext.Provider value={{ open: openFrom(0), next: stack[0] }}>
          <div className="space-y-4">
            {draft ? <DraftOutline draft={draft} focus={focus} focusTitle={lensTitle} /> : <LensOutline file={focus} />}
          </div>
        </PanelContext.Provider>
      </Panel>
      {stack.map((path, i) => (
        <Panel
          key={`${i}:${path}`}
          index={i + 1}
          title={titles[i]}
          collapsed={collapsed(i + 1)}
          current={current === i + 1}
          onFocus={() => setCurrent(i + 1)}
          onSpine={() => show(i + 1)}
          onClose={() => setStack(stack.slice(0, i))}
          tools={
            <>
              <HyperLink href={`/${path}`} className="hover:text-stone-900">as a page</HyperLink>
            </>
          }
        >
          <PanelContext.Provider value={{ open: openFrom(i + 1), next: stack[i + 1] }}>
            <PanelPage site={ctx.site} path={path} />
          </PanelContext.Provider>
        </Panel>
      ))}
      {/* Room past the last panel, so it can slide fully into view. */}
      <div className="shrink-0" style={{ width: spine }} />
    </div>
    {looking && <Look site={ctx.site} path={looking} focus={focus} />}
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

// the top bar (matelasse, after Jeff tried it): the site's own links, and a new lens

/** The guide and the repository, from the site's home page. */
export function SiteLinks({ site }: { site: string }) {
  const home = useQuery(pageQuery(site, ""));
  const links = home.data?.page.links ?? [];
  const guide = links.find((l) => l.rel.includes("help"));
  const repository = links.find((l) => l.rel.includes("repository"));
  const link = "pb-1.5 text-xs text-sky-700 hover:underline";
  return (
    <span className="flex items-baseline gap-3">
      {guide && (
        <Link to="/s/$site/$" params={{ site, _splat: resolvePath("", guide.href) }} className={link}>guide</Link>
      )}
      {repository && <a href={repository.href} target="_blank" rel="noreferrer" className={link}>repository ↗</a>}
    </span>
  );
}

/** "+ new lens": its name and where it's heading; by default it's the session from then on. */
export function NewLensButton() {
  const client = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [direction, setDirection] = useState("");
  const [session, setSession] = useState(true);
  const make = useMutation({
    mutationFn: async () => {
      const created = await post({ action: "create", name, intro: direction });
      if (session) await post({ action: "focus", file: created.file });
      return created.file as string;
    },
    onSuccess: (file) => {
      client.invalidateQueries({ queryKey: ["focus"] });
      client.invalidateQueries({ queryKey: ["page", "local"] });
      setOpen(false);
      setName("");
      setDirection("");
      router.navigate({ href: session ? "/s/local/" : `/s/local/${lensPath(file)}` });
    },
  });
  return (
    <span className="relative pb-1">
      <button type="button" className={button} onClick={() => setOpen(!open)}>+ new lens</button>
      {open && (
        <form
          className="absolute right-0 z-40 mt-1 w-96 space-y-2 rounded border border-stone-300 bg-white p-3 shadow-xl"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) make.mutate();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && name.trim()) make.mutate();
          }}
        >
          <textarea
            autoFocus
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            rows={3}
            placeholder="Where it's heading, in a sentence or two."
            className="w-full rounded border border-stone-300 p-2 text-sm"
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="A short name"
            className="w-full rounded border border-stone-300 px-2 py-1 text-sm"
          />
          <label className="flex items-center gap-2 text-xs text-stone-600">
            <input type="checkbox" checked={session} onChange={(e) => setSession(e.target.checked)} />
            make it the focus: the session, from now
          </label>
          {make.error && <p className="text-xs text-rose-700">{make.error.message}</p>}
          <div className="flex gap-2">
            <button type="submit" className={primary} disabled={make.isPending || !name.trim()}>Make it</button>
            <button type="button" className={button} onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </form>
      )}
    </span>
  );
}
