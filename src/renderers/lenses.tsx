// Lenses (chiffon): a lens's page drawn from its items, filtered by kind; "+ lens" on
// entries and plans; and the whole lens edited as markdown.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { LensRequest } from "../../server/lensesApi.ts";
import { pageQuery, useSettings } from "../app/api.ts";
import { HyperLink, usePageContext } from "../app/links.tsx";
import { SafeHtml } from "../app/SafeHtml.tsx";
import { all, type Item, items, text } from "../microdata/microdata.ts";
import { GenericItem } from "./generic.tsx";
import { CopyAction } from "./copy.tsx";
import { insertAt, useEditor, useKeys } from "../app/keys.tsx";
import { ItemView, register, type RendererProps } from "./registry.tsx";

const button = "rounded border border-stone-300 bg-white px-2 py-0.5 text-xs text-stone-600 hover:bg-stone-100";
const primary = "rounded bg-stone-800 px-2 py-0.5 text-xs text-white hover:bg-stone-700 disabled:opacity-50";

export async function post(body: LensRequest) {
  const res = await fetch("/api/lenses", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const reply = await res.json();
  if (!res.ok) throw Object.assign(new Error(reply.error ?? `The server answered ${res.status}.`), { reply });
  return reply;
}

function Rich({ item, name, className, as }: { item: Item; name: string; className?: string; as?: "div" | "span" }) {
  const v = all(item, name)[0];
  return v ? <SafeHtml element={v.element} className={className} as={as} /> : null;
}

const kindStyle: Record<string, string> = {
  Decision: "bg-sky-100 text-sky-800",
  Decline: "bg-rose-100 text-rose-800",
  Guess: "bg-amber-100 text-amber-800",
  Changed: "bg-violet-100 text-violet-800",
  Chose: "bg-teal-100 text-teal-800",
  Answered: "bg-emerald-100 text-emerald-800",
  Plan: "bg-stone-200 text-stone-700",
};

// one item of a lens

function LensItem({ item }: RendererProps) {
  const entry = all(item, "entry")[0];
  const kind = text(item, "kind");
  return (
    <div className="space-y-1 border-b border-stone-100 py-2" data-entry-block>
      <div className="flex flex-wrap items-baseline gap-2">
        {kind && <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${kindStyle[kind] ?? "bg-stone-100"}`}>{kind}</span>}
        {entry && entry.kind === "value"
          ? (
            <HyperLink href={entry.value} rel="lens-item" className="font-medium text-sky-800 hover:underline">
              {text(item, "title")}
            </HyperLink>
          )
          : <span className="text-rose-700">{text(item, "problem")}</span>}
        {text(item, "plan") && <span className="text-xs text-stone-500">in {text(item, "plan")}</span>}
        {text(item, "status") && <span className="rounded bg-stone-100 px-1 text-xs">{text(item, "status")}</span>}
      </div>
      {all(item, "note")[0] && <Rich item={item} name="note" className="ml-4 border-l-2 border-amber-300 pl-2 text-sm" />}
      <div className="flex flex-wrap items-baseline gap-2">
        <code className="font-mono text-[11px] text-stone-400">{text(item, "reference")}</code>
        {text(item, "reference") && <CopyAction fixed={text(item, "reference")} label="copy" />}
      </div>
    </div>
  );
}

register("lensItem", { id: "row", label: "row", component: LensItem });

// a lens's page

const filters: { id: string; label: string; keep: (i: Item) => boolean }[] = [
  { id: "all", label: "all", keep: () => true },
  { id: "decisions", label: "Decisions", keep: (i) => text(i, "kind") === "Decision" },
  { id: "declines", label: "Declines", keep: (i) => text(i, "kind") === "Decline" },
  { id: "open", label: "open guesses", keep: (i) => text(i, "kind") === "Guess" && text(i, "status") === "open" },
];

const lensShown = ["title", "itemCount", "file", "repository", "repositoryNote", "intro", "lensItem", "closing"];

function LensPage({ item }: RendererProps) {
  const ctx = usePageContext();
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(false);
  const lensItems = items(item, "lensItem");
  const keep = filters.find((f) => f.id === filter)!.keep;
  const shown = lensItems.filter(keep);
  const file = text(item, "file");
  const keys = useKeys();
  useEffect(() => {
    if (!ctx.local || !file) return;
    keys.setOpenLens(file);
    return () => keys.setOpenLens(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.local, file]);
  return (
    <article className="max-w-4xl space-y-3">
      <h1 className="text-2xl font-semibold">{text(item, "title")}</h1>
      <div className="flex flex-wrap items-baseline gap-x-4 text-sm text-stone-500" data-page-actions>
        <code className="font-mono">{file}</code>
        {text(item, "repository") && <span>repository <code>{text(item, "repository")}</code></span>}
        {text(item, "repositoryNote") && <span className="text-amber-700">{text(item, "repositoryNote")}</span>}
        <span>{text(item, "itemCount")} items</span>
        {ctx.local && file && !editing && <button type="button" className={button} onClick={() => setEditing(true)}>edit</button>}
        {file && <CopyAction fixed={file} />}
      </div>
      {editing && file
        ? <LensEditor file={file} onDone={() => setEditing(false)} />
        : (
          <>
            <Rich item={item} name="intro" className="text-stone-700" />
            {lensItems.length > 0 && (
              <div className="flex gap-1 text-xs">
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`rounded px-2 py-0.5 ${f.id === filter ? "bg-stone-800 text-white" : "bg-stone-200 text-stone-700"}`}
                  >
                    {f.label} <span className="opacity-60">{lensItems.filter(f.keep).length}</span>
                  </button>
                ))}
              </div>
            )}
            <div>{shown.map((li, i) => <ItemView key={i} name="lensItem" item={li} />)}</div>
            <Rich item={item} name="closing" className="text-stone-700" />
          </>
        )}
      {item.values.some((v) => !lensShown.includes(v.name)) && <GenericItem item={item} skip={lensShown} />}
    </article>
  );
}

register("page:lens", { id: "lens", label: "lens", component: LensPage });

/** The whole lens as markdown. Saving is refused when it changed since it was read. */
function LensEditor({ file, onDone }: { file: string; onDone: () => void }) {
  const ctx = usePageContext();
  const client = useQueryClient();
  const [state, setState] = useState<{ text: string; sha256: string; original: string } | undefined>();
  const [conflict, setConflict] = useState<string | undefined>();
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    post({ action: "read", file }).then((r) => setState({ text: r.text, sha256: r.sha256, original: r.text }));
  }, [file]);
  useEffect(() => ref.current?.focus(), [state === undefined]);
  const save = useMutation({
    mutationFn: () => post({ action: "save", file, text: state!.text, sha256: state!.sha256 }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["page", ctx.site] });
      onDone();
    },
    onError: (e: Error & { reply?: { current?: string } }) => setConflict(e.reply?.current),
  });
  // While it's open, it's the editor `space c` cancels and the explorer's `i` inserts into (brocade).
  useEditor(
    state && {
      insert: (t) => insertAt(ref.current, state.text, (text) => setState({ ...state, text }), t),
      cancel: () => {
        if (state.text === state.original || confirm("Throw away your changes to the lens?")) onDone();
      },
    },
  );
  if (!state) return <p className="text-sm text-stone-500">Reading {file}…</p>;
  const cancel = () => {
    if (state.text === state.original || confirm("Throw away your changes to the lens?")) onDone();
  };
  return (
    <div className="space-y-2 rounded border border-amber-300 bg-amber-50 p-2">
      <p className="text-xs text-amber-900">
        Notes go indented under their item; prose after the list is the lens's closing. ctrl+enter saves; esc leaves the
        box; ctrl+space e finds a reference.
      </p>
      <textarea
        ref={ref}
        value={state.text}
        rows={Math.max(12, state.text.split("\n").length + 2)}
        onChange={(e) => setState({ ...state, text: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            save.mutate();
          } else if (e.key === "Escape") {
            e.preventDefault();
            ref.current?.blur();
          }
        }}
        className="w-full rounded border border-stone-300 bg-white p-2 font-mono text-sm"
      />
      {save.error && <p className="text-xs text-rose-700">{save.error.message}</p>}
      {conflict !== undefined && (
        <div className="space-y-1">
          <pre className="max-h-64 overflow-auto rounded bg-white p-2 text-xs">{conflict}</pre>
          <button
            type="button"
            className={button}
            onClick={async () => {
              const r = await post({ action: "read", file });
              setState({ text: r.text, sha256: r.sha256, original: r.text });
              setConflict(undefined);
              save.reset();
            }}
          >
            start again from how it reads now
          </button>
        </div>
      )}
      <div className="flex gap-2">
        <button type="button" className={primary} disabled={save.isPending} onClick={() => save.mutate()}>Save</button>
        <button type="button" className={button} onClick={cancel} data-key-action="cancel">Cancel</button>
      </div>
    </div>
  );
}

// one lens, in a list

function LensRow({ item }: RendererProps) {
  const url = all(item, "url")[0];
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 py-1">
      {url && url.kind === "value"
        ? <HyperLink href={url.value} className="font-medium text-sky-800 hover:underline">{text(item, "title")}</HyperLink>
        : <span>{text(item, "title")}</span>}
      <span className="text-xs text-stone-500">
        {text(item, "file") && <code>{text(item, "file")}</code>} · <ItemCount item={item} />
      </span>
    </div>
  );
}

/** "3 items", or what the page says instead, like "notes only" (pongee). */
function ItemCount({ item }: { item: Item }) {
  const v = all(item, "itemCount")[0];
  if (!v) return null;
  const shown = (v.element.textContent ?? "").trim();
  return <>{shown && !/^\d+$/.test(shown) ? shown : `${text(item, "itemCount")} items`}</>;
}

register("lens", { id: "row", label: "row", component: LensRow });

// "+ lens"

/** Adds an entry, or the whole plan, to a lens: the last one used, another, or a new one. */
export function LensAction({ entry }: { entry?: Item }) {
  const ctx = usePageContext();
  const client = useQueryClient();
  const { data: settings } = useSettings();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [done, setDone] = useState<string | undefined>();
  const lensesPage = useQuery({ ...pageQuery(ctx.site, "lenses/"), enabled: open && !!ctx.collect });
  const add = useMutation({
    mutationFn: (lens: { file: string } | { name: string }) => {
      const main = lensesPage.data?.page.main;
      return post({
        action: "append",
        lens,
        plan: ctx.collect!,
        entry: entry ? { kind: text(entry, "kind") ?? "", title: text(entry, "title") ?? "" } : undefined,
        firstCommit: main ? text(main, "firstCommit") : undefined,
      });
    },
    onSuccess: (r: { file: string; added: boolean }) => {
      setDone(r.added ? `added to ${r.file}` : `already in ${r.file}`);
      setOpen(false);
      setName("");
      client.invalidateQueries({ queryKey: ["page", ctx.site] });
      client.invalidateQueries({ queryKey: ["settings"] });
    },
  });
  if (!ctx.collect) return null;
  const lenses = (lensesPage.data?.page.main ? items(lensesPage.data.page.main, "lens") : [])
    .map((l) => ({ title: text(l, "title") ?? "", file: text(l, "file") ?? "" }))
    // The focus is a link to another lens, not a lens of its own (corduroy).
    .filter((l) => l.file && l.file !== "drafts/lenses/focus.md")
    .sort((a, b) => (a.file === settings?.lastLens ? -1 : b.file === settings?.lastLens ? 1 : 0));
  return (
    <span className="relative inline-block">
      <button
        type="button"
        className={button}
        onClick={() => {
          setOpen(!open);
          setDone(undefined);
        }}
        data-key-action="lens"
        title={entry ? "Add this entry to a lens" : "Add the whole plan to a lens"}
      >
        + lens{entry ? "" : " (whole plan)"}
      </button>
      {done && <span className="ml-2 text-xs text-emerald-700">{done}</span>}
      {open && (
        <div className="absolute left-0 z-30 mt-1 w-72 space-y-1 rounded border border-stone-300 bg-white p-2 shadow-lg">
          {lensesPage.isPending && <p className="text-xs text-stone-500">Reading your lenses…</p>}
          {lenses.map((l) => (
            <button
              key={l.file}
              type="button"
              disabled={add.isPending}
              onClick={() => add.mutate({ file: l.file })}
              className="block w-full rounded px-2 py-1 text-left text-sm hover:bg-stone-100"
            >
              {l.title}
              {l.file === settings?.lastLens && <span className="ml-2 text-xs text-stone-400">last used</span>}
            </button>
          ))}
          <form
            className="flex gap-1 pt-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) add.mutate({ name });
            }}
          >
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
              placeholder="a new lens's name"
              className="min-w-0 flex-1 rounded border border-stone-300 px-2 py-0.5 text-sm"
            />
            <button type="submit" className={primary} disabled={add.isPending || !name.trim()}>new</button>
          </form>
          {add.error && <p className="text-xs text-rose-700">{add.error.message}</p>}
        </div>
      )}
    </span>
  );
}

// a lens from nothing (gabardine)

/** "New lens": a name, and what it's for, which becomes its intro. Then its page. */
export function NewLens({ firstCommit }: { firstCommit?: string }) {
  const ctx = usePageContext();
  const client = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [intro, setIntro] = useState("");
  const create = useMutation({
    mutationFn: () => post({ action: "create", name, intro, firstCommit }),
    onSuccess: (r: { slug: string }) => {
      client.invalidateQueries({ queryKey: ["page", ctx.site] });
      client.invalidateQueries({ queryKey: ["settings"] });
      router.navigate({ href: `/s/${ctx.site}/lenses/${r.slug}/` });
    },
  });
  if (!ctx.local) return null;
  if (!open) return <button type="button" className={button} onClick={() => setOpen(true)}>+ new lens</button>;
  const cancel = () => {
    if ((!name.trim() && !intro.trim()) || confirm("Throw away this lens?")) setOpen(false);
  };
  return (
    <form
      className="max-w-2xl space-y-2 rounded border border-amber-300 bg-amber-50 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) create.mutate();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancel();
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && name.trim()) create.mutate();
      }}
    >
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Its name, like “a11y weak spots”"
        className="w-full rounded border border-stone-300 bg-white px-2 py-1"
      />
      <textarea
        value={intro}
        onChange={(e) => setIntro(e.target.value)}
        rows={4}
        placeholder="What it's for, in a sentence or two: the question, and what would count. Whoever fills it starts here."
        className="w-full rounded border border-stone-300 bg-white p-2 font-mono text-sm"
      />
      {create.error && <p className="text-xs text-rose-700">{create.error.message}</p>}
      <div className="flex gap-2">
        <button type="submit" className={primary} disabled={create.isPending || !name.trim()}>Create</button>
        <button type="button" className={button} onClick={cancel}>Cancel</button>
      </div>
    </form>
  );
}

/** A full list. The lenses list also offers a new lens, on the local site. */
function ListPage({ item }: RendererProps) {
  const isLenses = all(item, "firstCommit").length > 0;
  return (
    <div className="space-y-3">
      {isLenses && <NewLens firstCommit={text(item, "firstCommit")} />}
      <GenericItem item={item} />
    </div>
  );
}

register("page:list", { id: "list", label: "list", component: ListPage });
