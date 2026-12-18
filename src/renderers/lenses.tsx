// Lenses (chiffon): a lens drawn from its items, filtered by kind; "+ lens" on entries and
// plans; and the whole lens edited as markdown. The app reads lenses from drafts/lenses/
// itself (matelasse); phoropter's lens pages aren't read.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useRouter } from "@tanstack/react-router";
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from "react";
import type { LensRequest, LensSummary } from "../../server/lensesApi.ts";
import type { LensNote, NotesRequest } from "../../server/annotate.ts";
import { type LensItemText, parseLens, type Place } from "../../server/lenses.ts";
import { md, mdInline } from "../lens/markdown.ts";
import { type Resolved, useHeadCommit, useResolution } from "../lens/resolve.ts";
import { withZoom } from "../app/zoom.tsx";
import { useSettings } from "../app/api.ts";
import { HyperLink, usePageContext } from "../app/links.tsx";
import { SafeHtml } from "../app/SafeHtml.tsx";
import { all, type Item, text } from "../microdata/microdata.ts";
import { GenericItem } from "./generic.tsx";
import { CopyAction } from "./copy.tsx";
import { insertAt, useEditor, useKeys } from "../app/keys.tsx";
import { register, type RendererProps } from "./registry.tsx";
import { NoteEditor } from "./annotating.tsx";
import { EntryCode } from "./tour.tsx";

/** Whether a lens shows its items' code (bengaline): on, with a switch to read it as a list. */
const CodeShown = createContext(false);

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

const kindStyle: Record<string, string> = {
  Decision: "bg-sky-100 text-sky-800",
  Decline: "bg-rose-100 text-rose-800",
  Guess: "bg-amber-100 text-amber-800",
  Changed: "bg-violet-100 text-violet-800",
  Chose: "bg-teal-100 text-teal-800",
  Answered: "bg-emerald-100 text-emerald-800",
  Plan: "bg-stone-200 text-stone-700",
};

// answering a lens (shalloon, then cheesecloth): notes beside the lens, in the annotating
// agreement's form, never written into it. One member leaves them; the other dissolves them.

type Section = "intro" | "closing";

interface Answering {
  /** Notes on one item or paragraph. */
  notesAt: (place: Place) => LensNote[];
  /** Every note waiting beside the lens. */
  count: number;
  /** Notes with no quote (added), and ones whose quote is gone. */
  whole: LensNote[];
  loose: LensNote[];
  write: (body: NoteAction) => Promise<void>;
  adding: boolean;
  setAdding: (open: boolean) => void;
}

type NoteAction =
  | { action: "lens-note"; place: Place; text: string }
  | { action: "lens-add"; label: string; text: string }
  | { action: "edit"; note: { heading: string; quote: string }; text: string }
  | { action: "delete"; note: { heading: string; quote: string } };

const AnsweringContext = createContext<Answering | undefined>(undefined);

/** What a drop asks: the other member does it, having read it (cheesecloth). A reason may follow. */
const dropAsk = "Drop this.";
const asksToDrop = (comment: string) => comment.startsWith(dropAsk);

const samePlace = (a: Place, b: Place) =>
  a.kind === "item" && b.kind === "item"
    ? a.reference === b.reference && a.nth === b.nth
    : a.kind === "paragraph" && b.kind === "paragraph" && a.section === b.section && a.index === b.index;

async function postNote(body: NotesRequest) {
  const res = await fetch("/api/notes", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const reply = await res.json();
  if (!res.ok) throw new Error(reply.error ?? `The server answered ${res.status}.`);
  return reply;
}

/** A lens's notes, read through the app's server, as the lens is (matelasse). */
function useAnswering(file: string | undefined): Answering | undefined {
  const client = useQueryClient();
  const [adding, setAdding] = useState(false);
  const list = useQuery({
    queryKey: ["lens-notes", file],
    queryFn: () =>
      postNote({ target: { kind: "lens", file: file!, sha256: "" }, action: "lens-list" }) as Promise<
        { notes: LensNote[]; sha256: string }
      >,
    enabled: !!file,
  });
  if (!file || !list.data) return undefined;
  const { notes, sha256 } = list.data;
  return {
    count: notes.length,
    notesAt: (place) => notes.filter((n) => typeof n.place === "object" && samePlace(n.place, place)),
    whole: notes.filter((n) => n.place === "whole"),
    loose: notes.filter((n) => n.place === "loose"),
    write: async (body) => {
      try {
        await postNote({ target: { kind: "lens", file, sha256 }, ...body } as NotesRequest);
      } finally {
        client.invalidateQueries({ queryKey: ["lens-notes", file] });
        client.invalidateQueries({ queryKey: ["lenses-waiting"] });
      }
    },
    adding,
    setAdding,
  };
}

/** A box that writes one note, then closes. */
function Write({ label, onSave, onDone, children }: {
  label: string;
  onSave: (text: string) => Promise<void>;
  onDone: () => void;
  children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  return (
    <NoteEditor
      label={label}
      busy={busy}
      error={error}
      onDone={onDone}
      onSave={async (t) => {
        setBusy(true);
        setError(undefined);
        try {
          await onSave(t);
          onDone();
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
    </NoteEditor>
  );
}

/** The notes on one place, each with edit and remove. */
function PlacedNotes({ notes }: { notes: LensNote[] }) {
  const answering = useContext(AnsweringContext)!;
  const [editing, setEditing] = useState<number | undefined>();
  if (!notes.length) return null;
  return (
    <div className="my-1 space-y-1">
      {notes.map((n, i) => {
        const note = { heading: n.heading, quote: n.quote };
        return editing === i
          ? (
            <Write
              key={i}
              label={`Editing ${n.author}'s note`}
              onDone={() => setEditing(undefined)}
              onSave={(t) => answering.write({ action: "edit", note, text: t })}
            />
          )
          : (
            <div key={i} className="ml-4 rounded border-l-2 border-amber-400 bg-amber-50 px-2 py-1 text-sm">
              <div className="flex items-baseline gap-2 text-xs text-amber-900">
                <span className="font-medium">{n.author}</span>
                {asksToDrop(n.comment) && <span className="rounded bg-rose-100 px-1 text-rose-800">asks to drop</span>}
                <span className="ml-auto flex gap-1">
                  <button type="button" className={button} onClick={() => setEditing(i)}>edit</button>
                  <button type="button" className={button} onClick={() => answering.write({ action: "delete", note })}>
                    remove
                  </button>
                </span>
              </div>
              {n.comment !== dropAsk && (
                <p className="whitespace-pre-wrap">{asksToDrop(n.comment) ? n.comment.slice(dropAsk.length).trim() : n.comment}</p>
              )}
            </div>
          );
      })}
    </div>
  );
}

/** "note" (or "reply") and "drop" for one place; both leave a note. */
function PlaceActions({ place, noteLabel, onNote, className }: {
  place: Place;
  noteLabel: string;
  onNote: () => void;
  className?: string;
}) {
  const answering = useContext(AnsweringContext);
  const [error, setError] = useState<string | undefined>();
  if (!answering) return null;
  const asked = answering.notesAt(place).some((n) => asksToDrop(n.comment));
  return (
    <span className={`flex items-baseline gap-1 ${className ?? ""}`}>
      <button type="button" className={button} onClick={onNote} data-key-action="note">{noteLabel}</button>
      <button
        type="button"
        className={button}
        disabled={asked}
        title="Leaves a note asking for it to be dropped"
        onClick={() => answering.write({ action: "lens-note", place, text: dropAsk }).catch((e) => setError(e.message))}
        data-key-action="drop"
      >
        drop
      </button>
      {error && <span className="text-xs text-rose-700">{error}</span>}
    </span>
  );
}

/** At the lens's end: the added notes, and the box that adds one, with a label. */
function Add() {
  const answering = useContext(AnsweringContext);
  const [label, setLabel] = useState("Reply");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (answering?.adding) ref.current?.scrollIntoView({ block: "center" });
  }, [answering?.adding]);
  if (!answering) return null;
  return (
    <div ref={ref} className="space-y-1 py-2" data-entry-block>
      <PlacedNotes notes={answering.whole} />
      {answering.adding
        ? (
          <Write
            label="A note for the lens as a whole. It starts with its label."
            onDone={() => answering.setAdding(false)}
            onSave={(t) => answering.write({ action: "lens-add", label, text: t })}
          >
            <label className="flex items-baseline gap-2 text-xs text-amber-900">
              label
              <input
                list="lens-labels"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-32 rounded border border-stone-300 bg-white px-1 py-0.5"
              />
              <datalist id="lens-labels">
                {["Reply", "Watch", "Noticed", "Turned", "Tried"].map((l) => <option key={l} value={l} />)}
              </datalist>
            </label>
          </Write>
        )
        : <button type="button" className={button} onClick={() => answering.setAdding(true)} data-key-action="note">add</button>}
    </div>
  );
}

/** A label at a paragraph's start: a few words, an optional (source), a colon (tattersall). */
export const labelled = /^([A-Z][\w'’ ]{0,30}?)(\s*\([^)]*\))?:\s+/;

/** A lens's intro or closing; on the local lens's page, each paragraph a stop (tattersall). */
function Prose({ blocks, section }: { blocks: string[]; section: Section }) {
  const answering = useContext(AnsweringContext);
  if (!blocks.length) return null;
  if (!answering) return <SafeHtml element={md(blocks.join("\n\n"))} className="text-stone-700" />;
  return (
    <div className="text-stone-700">
      {blocks.map((b, i) => {
        // A block is one paragraph, list or fence: its first element is what's drawn.
        const el = md(b);
        return <Paragraph key={i} element={el.children.length === 1 ? el.firstElementChild! : el} section={section} index={i} />;
      })}
    </div>
  );
}

function Paragraph({ element, section, index }: { element: Element; section: Section; index: number }) {
  const answering = useContext(AnsweringContext)!;
  const [replying, setReplying] = useState(false);
  const starts = (element.textContent ?? "").replace(/\s+/g, " ").trim();
  const place: Place = { kind: "paragraph", section, index, starts };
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
  return (
    <div className="my-2 rounded py-0.5" data-entry-block>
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
        <PlaceActions place={place} noteLabel="reply" onNote={() => setReplying(true)} className="prose-actions shrink-0" />
      </div>
      <PlacedNotes notes={answering.notesAt(place)} />
      {replying && (
        <Write
          label="A note on this paragraph. It goes in the lens's notes, quoting it."
          onDone={() => setReplying(false)}
          onSave={(t) => answering.write({ action: "lens-note", place, text: t })}
        />
      )}
    </div>
  );
}

// one item of a lens (matelasse: from the file, its reference resolved through phoropter's links)

const viewStyle = "bg-indigo-100 text-indigo-800";

function LensItem({ item, resolved }: { item: LensItemText; resolved: Resolved }) {
  const ctx = usePageContext();
  const [noting, setNoting] = useState(false);
  const codeShown = useContext(CodeShown);
  const answering = useContext(AnsweringContext);
  const head = useHeadCommit(ctx.site);
  const location = useLocation();
  const router = useRouter();
  const place: Place = { kind: "item", reference: item.reference, nth: item.nth };
  const chip = (label: string, style: string) => (
    <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${style}`}>{label}</span>
  );
  return (
    <div className="space-y-1 border-b border-stone-100 py-2" data-entry-block>
      <div className="flex flex-wrap items-baseline gap-2">
        {resolved.kind === "entry" && (
          <>
            {chip(resolved.entryKind, kindStyle[resolved.entryKind] ?? "bg-stone-100")}
            <HyperLink href={resolved.href} rel="lens-item" className="font-medium text-sky-800 hover:underline">
              {resolved.title}
            </HyperLink>
            <span className="text-xs text-stone-500">in {resolved.plan}</span>
            {resolved.open && <span className="rounded bg-stone-100 px-1 text-xs">open</span>}
          </>
        )}
        {resolved.kind === "plan" && (
          <>
            {chip("Plan", kindStyle.Plan)}
            <HyperLink href={resolved.href} rel="lens-item" className="font-medium text-sky-800 hover:underline">
              {resolved.title}
            </HyperLink>
            <span className="text-xs text-stone-500">{resolved.plan}, whole</span>
          </>
        )}
        {resolved.kind === "view" && (
          <>
            {chip("View", viewStyle)}
            <HyperLink href={resolved.href} rel="lens-item" className="font-medium text-sky-800 hover:underline">
              {resolved.title}
            </HyperLink>
          </>
        )}
        {resolved.kind === "code" && (
          <>
            {chip("Code", "bg-stone-800 text-stone-100")}
            <code className="text-sm">{resolved.file}</code>
            {head && (
              <a
                className={button}
                href={`${location.pathname}${withZoom(location.searchStr, { file: resolved.file, commit: head })}`}
                onClick={(e) => {
                  e.preventDefault();
                  router.navigate({ href: `${location.pathname}${withZoom(location.searchStr, { file: resolved.file, commit: head })}` });
                }}
                data-key-action="zoom"
              >
                enhance
              </a>
            )}
          </>
        )}
        {resolved.kind === "web" && (
          <a href={resolved.href} target="_blank" rel="noreferrer" className="text-sky-800 hover:underline">{resolved.href}</a>
        )}
        {resolved.kind === "pending" && <span className="text-sm text-stone-400">reading…</span>}
        {resolved.kind === "problem" && <span className="text-sm text-rose-700" title={resolved.problem}>{item.reference}</span>}
      </div>
      {resolved.kind === "view" && resolved.sentence && <p className="ml-4 text-sm text-stone-600">{resolved.sentence}</p>}
      {item.note && <SafeHtml element={md(item.note)} className="ml-4 border-l-2 border-amber-300 pl-2 text-sm" />}
      {codeShown && resolved.kind === "entry" && <EntryCode href={resolved.href} />}
      <div className="flex flex-wrap items-baseline gap-2">
        <code className="font-mono text-[11px] text-stone-400">{item.reference}</code>
        {resolved.kind === "problem" && <span className="text-[11px] text-rose-600">{resolved.problem}</span>}
        <CopyAction fixed={item.reference} label="copy" />
        {answering && <PlaceActions place={place} noteLabel="note" onNote={() => setNoting(true)} />}
      </div>
      {answering && <PlacedNotes notes={answering.notesAt(place)} />}
      {answering && noting && (
        <Write
          label="A note on this item. It goes in the lens's notes, quoting the item's line."
          onDone={() => setNoting(false)}
          onSave={(t) => answering.write({ action: "lens-note", place, text: t })}
        />
      )}
    </div>
  );
}

// a lens, read from its file

const filters: { id: string; label: string; keep: (r: Resolved) => boolean }[] = [
  { id: "all", label: "all", keep: () => true },
  { id: "decisions", label: "Decisions", keep: (r) => r.kind === "entry" && r.entryKind === "Decision" },
  { id: "declines", label: "Declines", keep: (r) => r.kind === "entry" && r.entryKind === "Decline" },
  { id: "open", label: "open guesses", keep: (r) => r.kind === "entry" && r.open },
];

/** A lens's file, from its address in the app: `lenses/<name>/`. */
export const lensFileAt = (path: string) => {
  const m = /^lenses\/([^/]+)\/$/.exec(path);
  return m ? `drafts/lenses/${decodeURIComponent(m[1])}.md` : undefined;
};
/** And back: a lens's address in the app, from its file. */
export const lensPath = (file: string) => `lenses/${file.replace(/^drafts\/lenses\//, "").replace(/\.md$/, "")}/`;

/** A lens's text and hash, read from the file. Keyed under the site's pages, so a write anywhere reads it again. */
export function useLensText(file: string | undefined) {
  return useQuery({
    queryKey: ["page", "local", "@lens", file],
    queryFn: async () => {
      const r = await post({ action: "read", file: file! });
      return { text: r.text as string, sha256: r.sha256 as string, lens: parseLens(r.text) };
    },
    enabled: !!file,
  });
}

/** Every lens, from drafts/lenses/, last touched first; and the focus. */
export function useLensList() {
  return useQuery({
    queryKey: ["page", "local", "@lenses"],
    queryFn: async () => (await post({ action: "list" })) as { lenses: LensSummary[]; focus: string | null },
  });
}

export function LensView({ file, compact }: { file: string; compact?: boolean }) {
  const ctx = usePageContext();
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(false);
  const [codeShown, setCodeShown] = useState(true);
  const read = useLensText(file);
  const lens = read.data?.lens;
  const resolution = useResolution(ctx.site, lens?.items.map((i) => i.reference) ?? []);
  const keys = useKeys();
  const answering = useAnswering(file);

  useEffect(() => {
    keys.setOpenLens(file);
    return () => keys.setOpenLens(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);
  if (read.isError) return <p className="text-sm text-rose-700">Couldn't read {file}: {read.error.message}</p>;
  if (!lens) return <p className="text-sm text-stone-500">Reading {file}…</p>;
  const keep = filters.find((f) => f.id === filter)!.keep;
  const resolved = (r: string): Resolved => resolution.get(r) ?? { kind: "pending" };
  return (
    <article className="max-w-4xl space-y-3">
      <h1 className={compact ? "text-xl font-semibold" : "text-2xl font-semibold"}>
        <SafeHtml element={mdInline(lens.title)} as="span" />
      </h1>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-stone-500" data-page-actions>
        <code className="font-mono">{file}</code>
        {lens.repository && <span>repository <code>{lens.repository}</code></span>}
        <span>{lens.items.length} items</span>
        {!editing && <button type="button" className={button} onClick={() => setEditing(true)}>edit</button>}
        {answering && !editing && (
          <button type="button" className={button} onClick={() => answering.setAdding(true)}>add a note</button>
        )}
        {lens.items.some((i) => resolved(i.reference).kind === "entry") && !editing && (
          <button type="button" className={button} onClick={() => setCodeShown(!codeShown)}>
            {codeShown ? "hide code" : "show code"}
          </button>
        )}
        {answering && answering.count > 0 && (
          <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-900" title={file.replace(/\.md$/, ".notes.md")}>
            {answering.count} {answering.count === 1 ? "note" : "notes"} waiting
          </span>
        )}
        <CopyAction fixed={file} />
      </div>
      {editing
        ? <LensEditor file={file} onDone={() => setEditing(false)} />
        : (
          <AnsweringContext.Provider value={answering}>
            {answering && answering.loose.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs text-stone-500">Notes whose quote isn't in the lens anymore:</p>
                <PlacedNotes notes={answering.loose} />
              </div>
            )}
            <Prose blocks={lens.intro} section="intro" />
            {lens.items.length > 0 && (
              <div className="flex gap-1 text-xs">
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`rounded px-2 py-0.5 ${f.id === filter ? "bg-stone-800 text-white" : "bg-stone-200 text-stone-700"}`}
                  >
                    {f.label} <span className="opacity-60">{lens.items.filter((i) => f.keep(resolved(i.reference))).length}</span>
                  </button>
                ))}
              </div>
            )}
            <CodeShown.Provider value={codeShown}>
              <div>
                {lens.items.map((li) =>
                  keep(resolved(li.reference)) && (
                    <LensItem key={`${li.reference}#${li.nth}`} item={li} resolved={resolved(li.reference)} />
                  )
                )}
              </div>
            </CodeShown.Provider>
            <Prose blocks={lens.closing} section="closing" />
            <Add />
          </AnsweringContext.Provider>
        )}
    </article>
  );
}

/** A lens on a page of its own, at its address in the app (matelasse): the app's, not phoropter's. */
export function LensScreen({ file }: { file: string }) {
  return (
    <div className="space-y-4 p-6">
      <p className="border-b border-stone-200 pb-2 text-xs text-stone-500">
        A lens, read from <code>{file}</code>: the pair's whiteboard, not testimony.
      </p>
      <LensView file={file} />
    </div>
  );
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
  useEffect(() => {
    ref.current?.focus();
  }, [state === undefined]);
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

/**
 * A lens of its own: not the focus, which links to another (corduroy), and not a lens's
 * notes, which phoropter lists as a lens until it skips them (cheesecloth, phoropter #16).
 */
export function isLensFile(file: string | undefined): boolean {
  return !!file && file !== "drafts/lenses/focus.md" && !file.endsWith(".notes.md");
}

/** The lenses with notes waiting beside them. */
export function useWaiting(): Set<string> {
  const q = useQuery({
    queryKey: ["lenses-waiting"],
    queryFn: async () => new Set((await post({ action: "waiting" })).files as string[]),
  });
  return q.data ?? new Set();
}

export function NotesWaiting({ file }: { file?: string }) {
  const waiting = useWaiting();
  return file && waiting.has(file)
    ? <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-900">notes waiting</span>
    : null;
}

function LensRow({ item }: RendererProps) {
  const url = all(item, "url")[0];
  if (text(item, "file") && !isLensFile(text(item, "file"))) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 py-1">
      {url && url.kind === "value"
        ? <HyperLink href={url.value} className="font-medium text-sky-800 hover:underline">{text(item, "title")}</HyperLink>
        : <span>{text(item, "title")}</span>}
      <span className="text-xs text-stone-500">
        {text(item, "file") && <code>{text(item, "file")}</code>} · <ItemCount item={item} />
      </span>
      <NotesWaiting file={text(item, "file")} />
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
  const list = useLensList();
  const add = useMutation({
    mutationFn: (lens: { file: string } | { name: string }) =>
      post({
        action: "append",
        lens,
        plan: ctx.collect!,
        entry: entry ? { kind: text(entry, "kind") ?? "", title: text(entry, "title") ?? "" } : undefined,
      }),
    onSuccess: (r: { file: string; added: boolean }) => {
      setDone(r.added ? `added to ${r.file}` : `already in ${r.file}`);
      setOpen(false);
      setName("");
      client.invalidateQueries({ queryKey: ["page", ctx.site] });
      client.invalidateQueries({ queryKey: ["settings"] });
    },
  });
  if (!ctx.collect) return null;
  const lenses = [...(list.data?.lenses ?? [])]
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
          {list.isPending && <p className="text-xs text-stone-500">Reading your lenses…</p>}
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

/** "New lens": a name, and where it's heading, which becomes its intro (matelasse). Then its page. */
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
        placeholder="Where it's heading, in a sentence or two: “here's where I'd like to head today”. Whoever fills it starts here."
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
