// Lenses (chiffon): a reader's own subsets of plans in drafts/lenses/<name>.md. The
// append is ported from the TUI's (percale, lawn); editing writes the whole file, refused
// when it changed since it was read.

import { findEntry, parseSource, sha256Hex } from "./notes.ts";

/** A lens's file name for the name someone typed, as the TUI makes it. */
export function lensSlug(name: string): string {
  let out = "";
  let dash = false;
  for (const ch of name.trim().toLowerCase()) {
    if (/[a-z0-9]/.test(ch)) {
      out += ch;
      dash = false;
    } else if (!dash && out.length) {
      out += "-";
      dash = true;
    }
  }
  return out.replace(/-$/, "");
}

/** A reference in a code span: double backticks when it holds one. */
export function span(ref: string): string {
  return ref.includes("`") ? "`` " + ref + " ``" : "`" + ref + "`";
}

/**
 * Puts a new item right after the last item and the indented lines under it, so it
 * never lands below the lens's closing prose (lawn). With no items yet, at the end.
 */
export function insertItem(text: string, item: string): string {
  const lines = text.replace(/\n+$/, "").split("\n");
  let at = -1;
  lines.forEach((l, i) => {
    if (l.startsWith("- ") || l.startsWith("* ")) at = i;
  });
  if (at < 0) {
    if (lines.length && lines[lines.length - 1].trim() !== "") lines.push("");
    return [...lines, item].join("\n") + "\n";
  }
  let end = at + 1;
  for (let i = at + 1; i < lines.length; i++) {
    const l = lines[i];
    if (l !== "" && l[0] !== " " && l[0] !== "\t") break;
    if (l.trim() !== "") end = i + 1;
  }
  return [...lines.slice(0, end), item, ...lines.slice(end)].join("\n") + "\n";
}

/** A new lens: the repository's first commit, so it can travel, and its name as its title. */
export function newLens(name: string, firstCommit?: string): string {
  const head = firstCommit && firstCommit.length >= 7 ? `---\nrepository: ${firstCommit.slice(0, 7)}\n---\n\n` : "";
  return `${head}# ${name.trim()}\n\n`;
}

/**
 * The reference for an entry or a whole plan, with the entry's title as written in the
 * plan's markdown, found from what the page shows.
 */
export function reference(planFile: string, planText: string, entry?: { kind: string; title: string }): string {
  if (!entry) return planFile;
  const heading = findEntry(parseSource(planText), entry.kind, entry.title);
  if (!heading) throw new Error(`Couldn't find one "${entry.kind}: ${entry.title}" heading in ${planFile}.`);
  return `${planFile} › ${heading.text}`;
}

/** Adds a reference to a lens's text; undefined when it's already there. */
export function appendTo(text: string, ref: string): string | undefined {
  if (text.includes(span(ref))) return undefined;
  return insertItem(text, "- " + span(ref));
}

/** An item line's reference as written: its code span's text, or else the line's text. */
function itemReference(line: string): string | undefined {
  const m = /^[-*] (.*)$/.exec(line);
  if (!m) return undefined;
  const span = /^(`+) ?(.*?) ?\1(?!`)/.exec(m[1]);
  return (span ? span[2] : m[1]).trim();
}

/**
 * Where one item of a lens is (shalloon): its line and the indented lines under it, as
 * [start, end) line numbers, found by its reference as written and which one it is
 * when the same reference appears more than once.
 */
export function itemLines(text: string, reference: string, nth = 0): [number, number] | undefined {
  const lines = text.split("\n");
  let seen = 0;
  for (let i = 0; i < lines.length; i++) {
    if (itemReference(lines[i]) !== reference.trim()) continue;
    if (seen++ < nth) continue;
    let end = i + 1;
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j];
      if (l !== "" && l[0] !== " " && l[0] !== "\t") break;
      if (l.trim() !== "") end = j + 1;
    }
    return [i, end];
  }
  return undefined;
}

/** A note under an item, indented so it's that item's, signed at its end. */
export function noteOn(text: string, reference: string, nth: number, note: string, author: string): string | undefined {
  const at = itemLines(text, reference, nth);
  if (!at) return undefined;
  const body = note.trim().split("\n").map((l) => l.trimEnd()).filter((l) => l !== "");
  if (!body.length) return text;
  body[body.length - 1] += ` (${author})`;
  const lines = text.split("\n");
  // A note already there (under the line, or after the reference on it) gets a blank
  // line between, so the two stay two paragraphs and don't run together.
  const after = /^[-*] (`+) ?.*? ?\1(?!`)(.*)$/.exec(lines[at[0]])?.[2] ?? "";
  const spoken = at[1] - at[0] > 1 || after.trim() !== "" ? [""] : [];
  lines.splice(at[1], 0, ...spoken, ...body.map((l) => "  " + l.trimStart()));
  return lines.join("\n");
}

/** Removes an item and the lines under it; what was removed, and where, for an undo. */
export function dropItem(text: string, reference: string, nth: number):
  | { text: string; removed: string; at: number }
  | undefined {
  const at = itemLines(text, reference, nth);
  if (!at) return undefined;
  const lines = text.split("\n");
  const removed = lines.splice(at[0], at[1] - at[0]);
  return { text: lines.join("\n"), removed: removed.join("\n"), at: at[0] };
}

/** Puts dropped lines back where they were. */
export function restoreItem(text: string, removed: string, at: number): string {
  const lines = text.split("\n");
  lines.splice(Math.min(at, lines.length), 0, ...removed.split("\n"));
  return lines.join("\n");
}

/** A reply at the lens's end, in its closing prose. */
export function replyTo(text: string, reply: string, author: string, date: string): string {
  return `${text.replace(/\n+$/, "")}\n\nReply (${author}, ${date}): ${reply.trim()}\n`;
}

export { sha256Hex };
