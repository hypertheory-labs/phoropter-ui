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
  setAnnotates,
  sha256Hex,
  type Source,
} from "./notes.ts";
import { readSettings, writeSettings } from "./settings.ts";
import { repoDir } from "./sites.ts";

export type Target = { kind: "draft"; sha256: string } | { kind: "plan"; file: string };

export type NotesRequest =
  & { target: Target }
  & (
    | { action: "comment"; entry?: { kind: string; title: string }; text: string }
    | { action: "answer"; prompt: { kind: string; text: string }; answer: Answer }
    | { action: "read" | "delete"; note: { heading: string; quote: string } }
    | { action: "edit"; note: { heading: string; quote: string }; text: string }
  );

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
  /** For a draft, its text, for the annotates: line. */
  draftText?: string;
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
    switch (body.action) {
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
