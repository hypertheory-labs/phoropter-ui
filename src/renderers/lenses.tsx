// Lenses (chiffon): a lens's page drawn from its items, filtered by kind; "+ lens" on
// entries and plans; and the whole lens edited as markdown.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from "react";
import type { LensRequest } from "../../server/lensesApi.ts";
import { pageQuery, useSettings } from "../app/api.ts";
import { HyperLink, usePageContext } from "../app/links.tsx";
import { SafeHtml } from "../app/SafeHtml.tsx";
import { all, type Item, items, text } from "../microdata/microdata.ts";
import { GenericItem } from "./generic.tsx";
import { CopyAction } from "./copy.tsx";
import { insertAt, useEditor, useKeys } from "../app/keys.tsx";
import { ItemView, register, type RendererProps } from "./registry.tsx";
import { NoteEditor } from "./annotating.tsx";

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

// answering a lens someone handed you (shalloon): drop, note, reply, one item at a time

type ItemAction =
  | { action: "note"; reference: string; nth: number; note: string }
  | { action: "drop"; reference: string; nth: number }
  | { action: "restore"; removed: string; at: number }
  | { action: "reply"; reply: string }
  | { action: "paragraph-reply"; section: Section; index: number; starts: string; reply: string }
  | { action: "paragraph-drop"; section: Section; index: number; starts: string };

type Section = "intro" | "closing";

interface Answering {
  /** Which one of its reference an item is, counted down the whole lens. */
  nth: (item: Item) => number;
  act: (body: ItemAction) => Promise<Record<string, unknown>>;
  /** Where an undo shows: `item:<n>`, or `<section>:<n>` for a paragraph. */
  dropped: (d: { removed: string; at: number; key: string; label: string }) => void;
  undoAt: (key: string) => ReactNode;
  position: (item: Item) => number;
}

const AnsweringContext = createContext<Answering | undefined>(undefined);

/** "drop" and "note" beside an item's "copy", on the local lens's page. */
function ItemActions({ item, onNote }: { item: Item; onNote: () => void }) {
  const answering = useContext(AnsweringContext);
  const [error, setError] = useState<string | undefined>();
  const reference = text(item, "reference");
  if (!answering || !reference) return null;
  const drop = async () => {
    setError(undefined);
    try {
      const r = await answering.act({ action: "drop", reference, nth: answering.nth(item) });
      answering.dropped({ removed: r.removed as string, at: r.at as number, key: `item:${answering.position(item)}`, label: reference });
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <>
      <button type="button" className={button} onClick={onNote} data-key-action="note">note</button>
      <button type="button" className={button} onClick={drop} data-key-action="drop">drop</button>
      {error && <span className="text-xs text-rose-700">{error}</span>}
    </>
  );
}

function ItemNote({ item, onDone }: { item: Item; onDone: () => void }) {
  const answering = useContext(AnsweringContext)!;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  return (
    <NoteEditor
      label="A note on this item. It goes under the item's line, signed."
      busy={busy}
      error={error}
      onDone={onDone}
      onSave={async (note) => {
        setBusy(true);
        try {
          await answering.act({ action: "note", reference: text(item, "reference")!, nth: answering.nth(item), note });
          onDone();
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}

/** The reply at the lens's end: `j` past the last item reaches it, `space n` opens it. */
function Reply() {
  const answering = useContext(AnsweringContext);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  if (!answering) return null;
  return (
    <div className="py-2" data-entry-block>
      {open
        ? (
          <NoteEditor
            label="Your reply. It goes at the end of the lens, as Reply (you, today): …"
            busy={busy}
            error={error}
            onDone={() => setOpen(false)}
            onSave={async (reply) => {
              setBusy(true);
              try {
                await answering.act({ action: "reply", reply });
                setOpen(false);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <p className="text-xs text-amber-900">A line starting with "- " becomes an item of the lens.</p>
          </NoteEditor>
        )
        : <button type="button" className={button} onClick={() => setOpen(true)} data-key-action="note">reply</button>}
    </div>
  );
}

/** A label at a paragraph's start: a few words, an optional (source), a colon (tattersall). */
const labelled = /^([A-Z][\w'’ ]{0,30}?)(\s*\([^)]*\))?:\s+/;

/** A lens's intro or closing; on the local lens's page, each paragraph a stop (tattersall). */
function Prose({ item, name }: { item: Item; name: Section }) {
  const answering = useContext(AnsweringContext);
  const v = all(item, name)[0];
  if (!v) return null;
  if (!answering) return <SafeHtml element={v.element} className="text-stone-700" />;
  return (
    <div className="text-stone-700">
      {Array.from(v.element.children).map((el, i) => (
        <div key={i}>
          {answering.undoAt(`${name}:${i}`)}
          <Paragraph element={el} section={name} index={i} />
        </div>
      ))}
      {answering.undoAt(`${name}:${v.element.children.length}`)}
    </div>
  );
}

function Paragraph({ element, section, index }: { element: Element; section: Section; index: number }) {
  const answering = useContext(AnsweringContext)!;
  const [replying, setReplying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const starts = (element.textContent ?? "").replace(/\s+/g, " ").trim();
  // The label leaves the text for a chip, when it's in the paragraph's first words.
  let shown = element;
  let label: { word: string; source?: string } | undefined;
  const first = element.firstChild;
  const m = first?.nodeType === 3 ? labelled.exec(first.textContent ?? "") : null;
  if (m) {
    label = { word: m[1], source: m[2]?.trim() };
    shown = element.cloneNode(true) as Element;
    shown.firstChild!.textContent = (first!.textContent ?? "").slice(m[0].length);
  }
  const drop = async () => {
    setError(undefined);
    try {
      const r = await answering.act({ action: "paragraph-drop", section, index, starts });
      answering.dropped({ removed: r.removed as string, at: r.at as number, key: `${section}:${index}`, label: starts.slice(0, 60) + "…" });
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <div className="group/para my-2 rounded py-0.5" data-entry-block>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          {label && (
            <span className="mr-1.5 rounded bg-stone-200 px-1.5 py-0.5 text-xs font-semibold text-stone-700" title={label.source}>
              {label.word}
            </span>
          )}
          <SafeHtml element={shown} as="span" />
          {label?.source && <span className="ml-1 text-xs text-stone-400">{label.source}</span>}
        </div>
        <div className="prose-actions flex shrink-0 gap-1">
          <button type="button" className={button} onClick={() => setReplying(true)} data-key-action="note">reply</button>
          <button type="button" className={button} onClick={drop} data-key-action="drop">drop</button>
        </div>
      </div>
      {error && <p className="text-xs text-rose-700">{error}</p>}
      {replying && (
        <NoteEditor
          label="A reply to this paragraph. It goes right after it, as Reply (you, today): …"
          busy={busy}
          error={error}
          onDone={() => setReplying(false)}
          onSave={async (reply) => {
            setBusy(true);
            try {
              await answering.act({ action: "paragraph-reply", section, index, starts, reply });
              setReplying(false);
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        />
      )}
    </div>
  );
}

// one item of a lens

function LensItem({ item }: RendererProps) {
  const entry = all(item, "entry")[0];
  const kind = text(item, "kind");
  const [noting, setNoting] = useState(false);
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
        <ItemActions item={item} onNote={() => setNoting(true)} />
      </div>
      {noting && <ItemNote item={item} onDone={() => setNoting(false)} />}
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
  const file = text(item, "file");
  const keys = useKeys();
  const answering = useAnswering(ctx.local ? file : undefined, lensItems);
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
            <AnsweringContext.Provider value={answering.context}>
              <Prose item={item} name="intro" />
            </AnsweringContext.Provider>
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
            <AnsweringContext.Provider value={answering.context}>
              <div>
                {lensItems.map((li, i) => (
                  <div key={i}>
                    {answering.undoAt(`item:${i}`)}
                    {keep(li) && <ItemView name="lensItem" item={li} />}
                  </div>
                ))}
                {answering.undoAt(`item:${lensItems.length}`)}
              </div>
              <Prose item={item} name="closing" />
              <Reply />
            </AnsweringContext.Provider>
          </>
        )}
      {item.values.some((v) => !lensShown.includes(v.name)) && <GenericItem item={item} skip={lensShown} />}
    </article>
  );
}

register("page:lens", { id: "lens", label: "lens", component: LensPage });

/**
 * The lens as it was read, its hash guarding every change to one item (shalloon), and
 * the last drop, undoable until the page is left or something else is written.
 */
function useAnswering(file: string | undefined, lensItems: Item[]) {
  const ctx = usePageContext();
  const client = useQueryClient();
  const read = useQuery({
    queryKey: ["lens-text", file],
    queryFn: () => post({ action: "read", file: file! }) as Promise<{ sha256: string }>,
    enabled: !!file,
  });
  const sha = useRef<string | undefined>(undefined);
  if (read.data) sha.current ??= read.data.sha256;
  useEffect(() => {
    if (read.data) sha.current = read.data.sha256;
  }, [read.data]);
  const [lastDrop, setLastDrop] = useState<{ removed: string; at: number; key: string; label: string } | undefined>();

  const act = async (body: ItemAction) => {
    if (body.action !== "restore") setLastDrop(undefined);
    try {
      const r = await post({ ...body, file: file!, sha256: sha.current ?? "" } as LensRequest);
      sha.current = r.sha256;
      return r;
    } finally {
      client.invalidateQueries({ queryKey: ["page", ctx.site] });
      client.invalidateQueries({ queryKey: ["lens-text", file] });
    }
  };

  const undoAt = (key: string) =>
    lastDrop && lastDrop.key === key && (
      <div className="flex items-baseline gap-2 border-b border-stone-100 py-2 text-sm text-stone-500">
        <span>Dropped <code className="font-mono text-xs">{lastDrop.label}</code></span>
        <button
          type="button"
          className={button}
          onClick={async () => {
            await act({ action: "restore", removed: lastDrop.removed, at: lastDrop.at });
            setLastDrop(undefined);
          }}
        >
          undo
        </button>
      </div>
    );

  const context: Answering | undefined = file && read.data
    ? {
      nth: (item) => {
        const ref = text(item, "reference");
        return lensItems.slice(0, lensItems.indexOf(item)).filter((i) => text(i, "reference") === ref).length;
      },
      position: (item) => lensItems.indexOf(item),
      act,
      dropped: setLastDrop,
      undoAt,
    }
    : undefined;

  return { context, undoAt: (key: string) => context?.undoAt(key) };
}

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
