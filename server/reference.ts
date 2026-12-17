// POST /api/reference (flannel): what "copy for Claude" copies for a plan, an as-built
// or the draft, with an entry's title as written in the markdown, not as the page
// shows it. Reads only; still only for the app's own page, since it reads files.

import { sameOrigin } from "./annotate.ts";
import { reference } from "./lenses.ts";
import { findEntry, parseSource } from "./notes.ts";
import { repoDir } from "./sites.ts";

export type ReferenceRequest =
  | { kind: "plan"; file: string; entry?: { kind: string; title: string } }
  // From a page that knows only the plan's name, as a file's page does (lampas).
  | { kind: "planName"; name: string; asBuilt?: boolean; entry?: { kind: string; title: string } }
  | { kind: "draft"; entry?: { kind: string; title: string } };

const draftFile = "drafts/plan.draft.md";

export async function handleReference(req: Request): Promise<Response> {
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  if (!sameOrigin(req)) return reply({ error: "Only from this app's own page." }, 403);
  const body = (await req.json()) as ReferenceRequest;
  let file: string;
  if (body.kind === "draft") file = draftFile;
  else if (body.kind === "plan") file = body.file;
  else {
    const suffix = `-${body.name}${body.asBuilt ? ".as-built" : ""}.md`;
    const found: string[] = [];
    for await (const e of Deno.readDir(`${repoDir()}/plans`)) if (e.name.endsWith(suffix)) found.push(`plans/${e.name}`);
    if (found.length !== 1) return reply({ error: `${found.length ? "More than one" : "No"} plan named ${body.name}.` }, 404);
    file = found[0];
  }
  if (body.kind !== "draft" && !/^plans\/[^/]+\.md$/.test(file)) return reply({ error: `Not a plan: ${file}` }, 400);
  let text: string;
  try {
    text = await Deno.readTextFile(`${repoDir()}/${file}`);
  } catch {
    return reply({ error: `No ${file} here.` }, 404);
  }
  try {
    if (body.kind === "draft") {
      if (!body.entry) return reply({ reference: draftFile });
      const h = findEntry(parseSource(text), body.entry.kind, body.entry.title);
      if (!h) throw new Error(`Couldn't find one "${body.entry.kind}: ${body.entry.title}" heading in the draft.`);
      return reply({ reference: `${draftFile} › ${h.text}` });
    }
    return reply({ reference: reference(file, text, body.entry) });
  } catch (e) {
    return reply({ error: (e as Error).message }, 409);
  }
}
