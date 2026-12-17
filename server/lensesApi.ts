// POST /api/lenses (chiffon): append to a lens, or read and save one whole. Only from
// the app's own page, only into drafts/lenses/.

import { author, sameOrigin } from "./annotate.ts";
import {
  appendTo,
  dropItem,
  dropParagraph,
  lensSlug,
  newLens,
  noteOn,
  reference,
  replyAfter,
  replyTo,
  restoreItem,
  type Section,
  sha256Hex,
} from "./lenses.ts";
import { readSettings, writeSettings } from "./settings.ts";
import { repoDir } from "./sites.ts";

export type LensRequest =
  | {
    action: "append";
    /** An existing lens's file, or a new lens's name. */
    lens: { file: string } | { name: string };
    /** The plan's file, or (from a list that gives only names) its name (corduroy). */
    plan?: string;
    planName?: string;
    entry?: { kind: string; title: string };
    firstCommit?: string;
  }
  | { action: "create"; name: string; intro: string; firstCommit?: string }
  | { action: "focus"; file?: string | null }
  | { action: "read"; file: string }
  | { action: "save"; file: string; text: string; sha256: string }
  // One item, by its reference as written and which one it is (shalloon).
  | { action: "note"; file: string; sha256: string; reference: string; nth: number; note: string }
  | { action: "drop"; file: string; sha256: string; reference: string; nth: number }
  | { action: "restore"; file: string; sha256: string; removed: string; at: number }
  | { action: "reply"; file: string; sha256: string; reply: string }
  // One paragraph of the prose, by its section, its place in it and how it starts (tattersall).
  | { action: "paragraph-reply"; file: string; sha256: string; section: Section; index: number; starts: string; reply: string }
  | { action: "paragraph-drop"; file: string; sha256: string; section: Section; index: number; starts: string };

const lensFile = /^drafts\/lenses\/[^/]+\.md$/;
export const focusFile = "drafts/lenses/focus.md";
const planFile = /^plans\/[^/]+\.md$/;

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

    if (body.action === "append") {
      const plan = body.plan ?? (body.planName ? await planByName(root, body.planName) : undefined);
      if (!plan || !planFile.test(plan)) throw new Refused(`Lenses hold plans in plans/, not ${plan}.`, 400);
      const planText = await readIfThere(`${root}/${plan}`);
      if (planText === undefined) throw new Refused(`No ${plan} here.`, 404);
      let ref: string;
      try {
        ref = reference(plan, planText, body.entry);
      } catch (e) {
        throw new Refused((e as Error).message);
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
        text = (await readIfThere(`${root}/${file}`)) ?? newLens(body.lens.name, body.firstCommit);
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
      await Deno.writeTextFile(`${root}/${file}`, newLens(body.name, body.firstCommit) + (intro ? intro + "\n" : ""));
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
    const write = async (text: string, extra: Record<string, unknown> = {}) => {
      const next = text.endsWith("\n") ? text : text + "\n";
      await Deno.writeTextFile(`${root}/${body.file}`, next);
      return reply({ ok: true, sha256: await sha256Hex(next), ...extra });
    };
    const gone = () => new Refused("That item isn't in the lens anymore. Here's how it reads now.", 409, { current });
    if (body.action === "save") return await write(body.text);
    if (body.action === "note") {
      const next = noteOn(current, body.reference, body.nth, body.note, await author());
      if (next === undefined) throw gone();
      return await write(next);
    }
    if (body.action === "drop") {
      const dropped = dropItem(current, body.reference, body.nth);
      if (!dropped) throw gone();
      return await write(dropped.text, { removed: dropped.removed, at: dropped.at });
    }
    if (body.action === "restore") return await write(restoreItem(current, body.removed, body.at));
    if (body.action === "reply") {
      if (!body.reply.trim()) throw new Refused("An empty reply says nothing.", 400);
      return await write(replyTo(current, body.reply, await author(), new Date().toLocaleDateString("en-CA")));
    }
    const moved = () =>
      new Refused("That paragraph isn't where the page showed it. Here's how the lens reads now.", 409, { current });
    if (body.action === "paragraph-reply") {
      if (!body.reply.trim()) throw new Refused("An empty reply says nothing.", 400);
      const date = new Date().toLocaleDateString("en-CA");
      const next = replyAfter(current, body.section, body.index, body.starts, body.reply, await author(), date);
      if (next === undefined) throw moved();
      return await write(next);
    }
    if (body.action === "paragraph-drop") {
      const dropped = dropParagraph(current, body.section, body.index, body.starts);
      if (!dropped) throw moved();
      return await write(dropped.text, { removed: dropped.removed, at: dropped.at });
    }
    throw new Refused("No such action.", 400);
  } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message, ...e.extra }, e.status);
    throw e;
  }
}
