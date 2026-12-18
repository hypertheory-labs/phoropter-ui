// POST /api/lenses (chiffon): append to a lens, or read and save one whole. Only from
// the app's own page, only into drafts/lenses/.

import { author, sameOrigin } from "./annotate.ts";
import { safePath } from "./code.ts";
import { appendTo, dropLensAsk, lensSlug, newLens, parseLens, reference, sha256Hex } from "./lenses.ts";
import { commentOf, parseNotes, quoteOf } from "./notes.ts";
import { readSettings, writeSettings } from "./settings.ts";
import { repoDir } from "./sites.ts";

export type LensRequest =
  | {
    action: "append";
    /** An existing lens's file, or a new lens's name. */
    lens: { file: string } | { name: string };
    /** The plan's file, or (from a list that gives only names) its name (corduroy). */
    plan?: string;
    /** Or a view's file, or a file in the repository, as written (matelasse). */
    reference?: string;
    planName?: string;
    entry?: { kind: string; title: string };
    firstCommit?: string;
  }
  | { action: "create"; name: string; intro: string; firstCommit?: string }
  | { action: "focus"; file?: string | null }
  | { action: "read"; file: string }
  | { action: "save"; file: string; text: string; sha256: string }
  // Which lenses have notes waiting beside them (cheesecloth).
  | { action: "waiting" }
  // Every lens, read from drafts/lenses/ (matelasse): phoropter's lens pages aren't read.
  | { action: "list" };

export interface LensSummary {
  file: string;
  title: string;
  /** The intro's first paragraph, as markdown: where the lens is heading. */
  direction: string;
  count: number;
  /** When the file last changed, for ordering by last touched. */
  modified: number;
  waiting: boolean;
  /** Who asked, in a whole-lens note, for it to be dropped (fustian). */
  dropAskedBy?: string;
}


/** Who asked for a lens to be dropped, from its notes beside it. */
function dropAsker(notesText: string): string | undefined {
  for (const n of parseNotes(notesText).notes) {
    if (quoteOf(n) || !commentOf(n).startsWith(dropLensAsk)) continue;
    return /^(?:L\d+(?:-\d+)?\s*)?—\s*(.*)$/.exec(n.heading)?.[1] ?? n.heading;
  }
  return undefined;
}

const lensFile = /^drafts\/lenses\/[^/]+\.md$/;
export const focusFile = "drafts/lenses/focus.md";
const planFile = /^plans\/[^/]+\.md$/;

/** The repository's first commit, which a new lens names so it can travel. */
async function firstCommitOf(root: string): Promise<string | undefined> {
  const out = await new Deno.Command("git", { args: ["rev-list", "--max-parents=0", "HEAD"], cwd: root, stdout: "piped", stderr: "null" })
    .output();
  return out.success ? new TextDecoder().decode(out.stdout).trim().split("\n").pop() : undefined;
}

async function listLenses(root: string): Promise<LensSummary[]> {
  const names: string[] = [];
  try {
    for await (const e of Deno.readDir(`${root}/drafts/lenses`)) {
      if (e.isFile || e.isSymlink) names.push(e.name);
    }
  } catch (e) {
    if (!(e instanceof Deno.errors.NotFound)) throw e;
  }
  const out: LensSummary[] = [];
  for (const name of names) {
    const file = `drafts/lenses/${name}`;
    // The focus is a link to a lens, and a lens's notes aren't a lens.
    if (file === focusFile || name.endsWith(".notes.md") || !lensFile.test(file)) continue;
    const stat = await Deno.lstat(`${root}/${file}`);
    if (!stat.isFile) continue;
    const lens = parseLens(await Deno.readTextFile(`${root}/${file}`));
    const notesName = name.replace(/\.md$/, ".notes.md");
    const waiting = names.includes(notesName);
    out.push({
      file,
      title: lens.title || name.replace(/\.md$/, ""),
      direction: lens.intro[0] ?? "",
      count: lens.items.length,
      modified: stat.mtime?.getTime() ?? 0,
      waiting,
      dropAskedBy: waiting ? dropAsker((await readIfThere(`${root}/drafts/lenses/${notesName}`)) ?? "") : undefined,
    });
  }
  return out.sort((a, b) => b.modified - a.modified);
}

/** A reference to something that isn't a plan: a view, or a file here. Never into drafts/. */
async function plainReference(root: string, ref: string): Promise<string> {
  const ok = safePath(ref) && !ref.startsWith("drafts/") && !ref.startsWith(".git/") &&
    (await Deno.stat(`${root}/${ref}`).then((s) => s.isFile, () => false));
  if (!ok) throw new Refused(`Nothing to refer to at ${ref}.`, 400);
  return ref;
}

class Refused extends Error {
  constructor(message: string, readonly status = 409, readonly extra: Record<string, unknown> = {}) {
    super(message);
  }
}

async function readIfThere(path: string): Promise<string | undefined> {
  try {
    return await Deno.readTextFile(path);
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return undefined;
    throw e;
  }
}

function checkLensFile(file: string) {
  if (!lensFile.test(file) || file.includes("..")) throw new Refused(`A lens lives in drafts/lenses/, not ${file}.`, 400);
}

/** A plan's file from its name, when exactly one plan has it (corduroy). */
async function planByName(root: string, name: string): Promise<string> {
  const found: string[] = [];
  for await (const e of Deno.readDir(`${root}/plans`)) {
    if (e.name.endsWith(`-${name}.md`) && !e.name.endsWith(".as-built.md")) found.push(`plans/${e.name}`);
  }
  if (found.length !== 1) throw new Refused(`${found.length ? "More than one" : "No"} plan is named ${name}.`);
  return found[0];
}

/**
 * The focus (corduroy): drafts/lenses/focus.md, a symlink to one lens, "like @latest".
 * With `file` undefined, reads it; with a lens's file, points it there; with null, clears it.
 */
async function focus(root: string, file: string | null | undefined): Promise<{ file: string | null }> {
  const link = `${root}/${focusFile}`;
  const current = async () => {
    try {
      return `drafts/lenses/${await Deno.readLink(link)}`;
    } catch {
      return null;
    }
  };
  if (file === undefined) return { file: await current() };
  // Check first, so a refused request leaves the focus as it was.
  if (file !== null) {
    checkLensFile(file);
    if (file === focusFile) throw new Refused("The focus can't point at itself.", 400);
    if ((await readIfThere(`${root}/${file}`)) === undefined) throw new Refused(`${file} isn't there.`, 404);
  }
  await Deno.remove(link).catch((e) => {
    if (!(e instanceof Deno.errors.NotFound)) throw e;
  });
  if (file === null) return { file: null };
  try {
    // Relative, so it still points right if the repository moves.
    await Deno.symlink(file.slice("drafts/lenses/".length), link);
  } catch (e) {
    throw new Refused(
      `Couldn't make the focus link (${(e as Error).message}). On Windows that needs Developer Mode or an administrator. The line for the chat still says it.`,
      500,
    );
  }
  return { file: await current() };
}

export async function handleLenses(req: Request): Promise<Response> {
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  if (!sameOrigin(req)) return reply({ error: "Lenses are written only from this app's own page." }, 403);
  const root = repoDir();
  try {
    const body = (await req.json()) as LensRequest;
    if (body.action === "focus") return reply(await focus(root, body.file));
    if (body.action === "waiting") {
      const files: string[] = [];
      try {
        for await (const e of Deno.readDir(`${root}/drafts/lenses`)) {
          if (e.name.endsWith(".notes.md")) files.push(`drafts/lenses/${e.name.replace(/\.notes\.md$/, ".md")}`);
        }
      } catch (e) {
        if (!(e instanceof Deno.errors.NotFound)) throw e;
      }
      return reply({ files });
    }

    if (body.action === "list") {
      // `me`: who the person at the app signs as, so a drop they asked for can leave their library.
      return reply({ lenses: await listLenses(root), focus: (await focus(root, undefined)).file, me: await author() });
    }

    if (body.action === "append") {
      let ref: string;
      if (body.reference !== undefined && !body.plan && !body.planName) {
        ref = await plainReference(root, body.reference);
      } else {
        const plan = body.plan ?? (body.planName ? await planByName(root, body.planName) : undefined);
        if (!plan || !planFile.test(plan)) throw new Refused(`Lenses hold plans in plans/, not ${plan}.`, 400);
        const planText = await readIfThere(`${root}/${plan}`);
        if (planText === undefined) throw new Refused(`No ${plan} here.`, 404);
        try {
          ref = reference(plan, planText, body.entry);
        } catch (e) {
          throw new Refused((e as Error).message);
        }
      }
      let file: string;
      let text: string | undefined;
      if ("file" in body.lens) {
        file = body.lens.file;
        checkLensFile(file);
        text = await readIfThere(`${root}/${file}`);
        if (text === undefined) throw new Refused(`${file} isn't there anymore.`, 404);
      } else {
        const slug = lensSlug(body.lens.name);
        if (!slug) throw new Refused("A lens needs a name with a letter or a number in it.", 400);
        file = `drafts/lenses/${slug}.md`;
        text = (await readIfThere(`${root}/${file}`)) ?? newLens(body.lens.name, body.firstCommit ?? await firstCommitOf(root));
      }
      const next = appendTo(text, ref);
      if (next !== undefined) {
        await Deno.mkdir(`${root}/drafts/lenses`, { recursive: true });
        await Deno.writeTextFile(`${root}/${file}`, next);
      }
      const settings = await readSettings();
      await writeSettings({ ...settings, lastLens: file });
      return reply({ file, added: next !== undefined, reference: ref });
    }

    if (body.action === "create") {
      const slug = lensSlug(body.name);
      if (!slug) throw new Refused("A lens needs a name with a letter or a number in it.", 400);
      const file = `drafts/lenses/${slug}.md`;
      if ((await readIfThere(`${root}/${file}`)) !== undefined) {
        throw new Refused(`There's already a lens at ${file}.`, 409, { file });
      }
      const intro = body.intro.trim();
      await Deno.mkdir(`${root}/drafts/lenses`, { recursive: true });
      await Deno.writeTextFile(`${root}/${file}`, newLens(body.name, body.firstCommit ?? await firstCommitOf(root)) + (intro ? intro + "\n" : ""));
      const settings = await readSettings();
      await writeSettings({ ...settings, lastLens: file });
      return reply({ file, slug });
    }

    checkLensFile(body.file);
    const current = await readIfThere(`${root}/${body.file}`);
    if (current === undefined) throw new Refused(`${body.file} isn't there.`, 404);
    if (body.action === "read") return reply({ text: current, sha256: await sha256Hex(current) });

    if ((await sha256Hex(current)) !== body.sha256) {
      throw new Refused("The lens changed since you opened it. Here's how it reads now.", 409, { current });
    }
    await Deno.writeTextFile(`${root}/${body.file}`, body.text.endsWith("\n") ? body.text : body.text + "\n");
    return reply({ ok: true });

  } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message, ...e.extra }, e.status);
    throw e;
  }
}
