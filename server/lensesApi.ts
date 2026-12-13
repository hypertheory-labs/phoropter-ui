// POST /api/lenses (chiffon): append to a lens, or read and save one whole. Only from
// the app's own page, only into drafts/lenses/.

import { sameOrigin } from "./annotate.ts";
import { appendTo, lensSlug, newLens, reference, sha256Hex } from "./lenses.ts";
import { readSettings, writeSettings } from "./settings.ts";
import { repoDir } from "./sites.ts";

export type LensRequest =
  | {
    action: "append";
    /** An existing lens's file, or a new lens's name. */
    lens: { file: string } | { name: string };
    plan: string;
    entry?: { kind: string; title: string };
    firstCommit?: string;
  }
  | { action: "create"; name: string; intro: string; firstCommit?: string }
  | { action: "read"; file: string }
  | { action: "save"; file: string; text: string; sha256: string };

const lensFile = /^drafts\/lenses\/[^/]+\.md$/;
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

export async function handleLenses(req: Request): Promise<Response> {
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  if (!sameOrigin(req)) return reply({ error: "Lenses are written only from this app's own page." }, 403);
  const root = repoDir();
  try {
    const body = (await req.json()) as LensRequest;
    if (body.action === "append") {
      if (!planFile.test(body.plan)) throw new Refused(`Lenses hold plans in plans/, not ${body.plan}.`, 400);
      const planText = await readIfThere(`${root}/${body.plan}`);
      if (planText === undefined) throw new Refused(`No ${body.plan} here.`, 404);
      let ref: string;
      try {
        ref = reference(body.plan, planText, body.entry);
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
    await Deno.writeTextFile(`${root}/${body.file}`, body.text.endsWith("\n") ? body.text : body.text + "\n");
    return reply({ ok: true });
  } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message, ...e.extra }, e.status);
    throw e;
  }
}
