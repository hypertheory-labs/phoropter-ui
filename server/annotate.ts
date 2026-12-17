// POST /api/notes: the one place the app writes (dimity). Only into the repository's
// drafts/, only from the app's own page, and never the draft or a plan.

import {
  type Answer,
  answer,
  answerLines,
  comment,
  commentOf,
  editNote,
  findEntry,
  findNote,
  findPrompt,
  formatNotes,
  type NotesFile,
  parseNotes,
  parseSource,
  quoted,
  quoteOf,
  setAnnotates,
  sha256Hex,
  type Source,
} from "./notes.ts";
import { type Place, placeOf, quoteFor } from "./lenses.ts";
import { readSettings, writeSettings } from "./settings.ts";
import { repoDir } from "./sites.ts";

export type Target =
  | { kind: "draft"; sha256: string }
  | { kind: "plan"; file: string }
  // A lens's notes, beside it (cheesecloth); the hash is the lens as the page read it.
  | { kind: "lens"; file: string; sha256: string };

export type NotesRequest =
  & { target: Target }
  & (
    | { action: "comment"; entry?: { kind: string; title: string }; text: string }
    | { action: "answer"; prompt: { kind: string; text: string }; answer: Answer }
    | { action: "read" | "delete"; note: { heading: string; quote: string } }
    | { action: "edit"; note: { heading: string; quote: string }; text: string }
    // On a lens (cheesecloth): a note on an item or a paragraph, one added with a label, and
    // every note with where it belongs.
    | { action: "lens-note"; place: Place; text: string }
    | { action: "lens-add"; label: string; text: string }
    | { action: "lens-list" }
  );

export interface LensNote {
  heading: string;
  quote: string;
  comment: string;
  author: string;
  /** Where it shows: its place, "whole" with no quote, "loose" when its quote is gone. */
  place: Place | "whole" | "loose";
}

class Refused extends Error {
  constructor(message: string, readonly status = 409) {
    super(message);
  }
}

const loopback = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** A write only from this app's own page: its Origin is the server's, on loopback. */
export function sameOrigin(req: Request): boolean {
  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  if (!host || !origin) return false;
  const hostname = host.replace(/:\d+$/, "");
  return loopback.has(hostname) && origin === `http://${host}`;
}

export async function author(): Promise<string> {
  const settings = await readSettings();
  if (settings.author) return settings.author;
  let name = "";
  try {
    const out = await new Deno.Command("git", { args: ["config", "user.name"], cwd: repoDir(), stdout: "piped" })
      .output();
    name = new TextDecoder().decode(out.stdout).trim();
  } catch { /* no git: fall through */ }
  name ||= Deno.env.get("USER") ?? "someone";
  await writeSettings({ ...settings, author: name });
  return name;
}

interface Opened {
  source: Source;
  notes: NotesFile;
  notesPath: string;
  title: string;
  name: string;
  /** For a draft or a lens, its text, for the annotates: line. */
  draftText?: string;
  /** For a lens: whether it's the version the page read. */
  fresh?: boolean;
}

async function readIfThere(path: string): Promise<string | undefined> {
  try {
    return await Deno.readTextFile(path);
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return undefined;
    throw e;
  }
}

async function open(target: Target): Promise<Opened> {
  const root = repoDir();
  if (target.kind === "draft") {
    const text = await readIfThere(`${root}/drafts/plan.draft.md`);
    if (text === undefined) throw new Refused("There's no draft in drafts/ anymore.", 404);
    if ((await sha256Hex(text)) !== target.sha256) {
      throw new Refused("The draft changed since you read it. Read it again, then write the note.");
    }
    const notesPath = `${root}/drafts/plan.draft.notes.md`;
    return {
      source: parseSource(text),
      notes: parseNotes((await readIfThere(notesPath)) ?? ""),
      notesPath,
      title: "plan.draft.md",
      name: "plan.draft.md",
      draftText: text,
    };
  }
  if (target.kind === "lens") {
    if (!/^drafts\/lenses\/[^/]+\.md$/.test(target.file) || target.file.endsWith(".notes.md")) {
      throw new Refused(`Notes go on a lens in drafts/lenses/, not ${target.file}.`, 400);
    }
    const text = await readIfThere(`${root}/${target.file}`);
    if (text === undefined) throw new Refused(`${target.file} isn't there anymore.`, 404);
    const name = target.file.slice("drafts/lenses/".length);
    const notesPath = `${root}/${target.file.replace(/\.md$/, ".notes.md")}`;
    return {
      source: parseSource(text),
      notes: parseNotes((await readIfThere(notesPath)) ?? ""),
      notesPath,
      title: name,
      name,
      draftText: text,
      fresh: (await sha256Hex(text)) === target.sha256,
    };
  }
  if (!/^plans\/[^/]+\.md$/.test(target.file) || target.file.endsWith(".as-built.md")) {
    throw new Refused(`Notes go on a plan in plans/, not ${target.file}.`, 400);
  }
  const text = await readIfThere(`${root}/${target.file}`);
  if (text === undefined) throw new Refused(`No ${target.file} in ${root}.`, 404);
  const base = target.file.slice("plans/".length);
  const notesPath = `${root}/drafts/${base.replace(/\.md$/, "")}.notes.md`;
  return {
    source: parseSource(text),
    notes: parseNotes((await readIfThere(notesPath)) ?? ""),
    notesPath,
    title: base,
    name: target.file,
  };
}

async function save(o: Opened) {
  if (!o.notes.notes.length) {
    // No notes left: the file goes, and with it the draft's freeze.
    await Deno.remove(o.notesPath).catch((e) => {
      if (!(e instanceof Deno.errors.NotFound)) throw e;
    });
    return;
  }
  await setAnnotates(o.notes, o.title, o.name, o.draftText);
  await Deno.mkdir(o.notesPath.slice(0, o.notesPath.lastIndexOf("/")), { recursive: true });
  await Deno.writeTextFile(o.notesPath, formatNotes(o.notes));
}

function noteIndex(o: Opened, note: { heading: string; quote: string }): number {
  const i = findNote(o.notes, note.heading, note.quote);
  if (i === undefined) {
    throw new Refused("That note isn't in the notes file as the page showed it, or two notes look the same. Read the page again.");
  }
  return i;
}

export async function handleNotes(req: Request): Promise<Response> {
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  if (!sameOrigin(req)) return reply({ error: "Notes are written only from this app's own page." }, 403);
  try {
    const body = (await req.json()) as NotesRequest;
    const o = await open(body.target);
    const stale = () => {
      if (o.fresh === false) throw new Refused("The lens changed since you read it. Read it again, then write the note.");
    };
    switch (body.action) {
      case "lens-list": {
        const text = o.draftText ?? "";
        const notes: LensNote[] = o.notes.notes.map((n) => {
          const quote = quoteOf(n);
          const m = /^(?:L(\d+)(?:-\d+)?\s*)?—\s*(.*)$/.exec(n.heading);
          return {
            heading: n.heading,
            quote,
            comment: commentOf(n),
            author: m?.[2] ?? n.heading,
            place: !quote ? "whole" : placeOf(text, quote, m?.[1] ? Number(m[1]) : undefined) ?? "loose",
          };
        });
        return reply({ notes, sha256: await sha256Hex(text) });
      }
      case "lens-note": {
        stale();
        if (!body.text.trim()) throw new Refused("The note is empty.", 400);
        const at = quoteFor(o.draftText ?? "", body.place);
        if (!at) throw new Refused("That isn't in the lens where the page showed it. Read the page again.");
        quoted(o.notes, o.source, at, await author(), body.text.trim());
        break;
      }
      case "lens-add": {
        stale();
        if (!body.text.trim()) throw new Refused("The note is empty.", 400);
        const label = body.label.trim();
        comment(o.notes, o.source, undefined, await author(), label ? `${label}: ${body.text.trim()}` : body.text.trim());
        break;
      }
      case "comment": {
        let entry;
        if (body.entry) {
          entry = findEntry(o.source, body.entry.kind, body.entry.title);
          if (!entry) throw new Refused(`Couldn't find one "${body.entry.kind}: ${body.entry.title}" heading in the file.`);
        }
        if (!body.text.trim()) throw new Refused("The note is empty.", 400);
        comment(o.notes, o.source, entry, await author(), body.text.trim());
        break;
      }
      case "answer": {
        const p = findPrompt(o.source, body.prompt.kind, body.prompt.text);
        if (!p) throw new Refused(`Couldn't find the prompt "${body.prompt.kind}: ${body.prompt.text}" in the file.`);
        try {
          answer(o.notes, o.source, p, answerLines(p, body.answer));
        } catch (e) {
          throw new Refused((e as Error).message, 400);
        }
        break;
      }
      case "read":
        return reply({ text: commentOf(o.notes.notes[noteIndex(o, body.note)]) });
      case "edit": {
        if (!body.text.trim()) throw new Refused("The note is empty; remove it instead.", 400);
        editNote(o.notes, noteIndex(o, body.note), body.text.trim());
        break;
      }
      case "delete":
        o.notes.notes.splice(noteIndex(o, body.note), 1);
        break;
    }
    await save(o);
    return reply({ ok: true });
  } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message }, e.status);
    throw e;
  }
}
