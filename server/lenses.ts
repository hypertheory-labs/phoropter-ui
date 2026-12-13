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

export { sha256Hex };
