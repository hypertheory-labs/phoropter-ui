// The home is the work (corduroy): phoropter's home page, drawn as where the pair are in
// the cycle. With a draft up, the draft; with none, the lenses and one focus; then what
// waits on the agent; then the reference lenses are made from. Everything here is on
// phoropter's pages: the app arranges, and infers nothing.

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { pageQuery } from "../app/api.ts";
import { HyperLink, usePageContext } from "../app/links.tsx";
import { all, has, type Item, items, text } from "../microdata/microdata.ts";
import { GenericItem } from "./generic.tsx";
import { isLensFile, NewLens, NotesWaiting, post } from "./lenses.tsx";
import { register, type RendererProps } from "./registry.tsx";

const button = "rounded border border-stone-300 bg-white px-2 py-0.5 text-xs text-stone-600 hover:bg-stone-100";
const primary = "rounded bg-stone-800 px-2 py-0.5 text-xs text-white hover:bg-stone-700 disabled:opacity-50";
const section = "space-y-2 rounded-lg border border-stone-200 bg-white p-4";
const heading = "text-xs font-semibold uppercase tracking-wide text-stone-500";

/** The first sentence of an item's intro, as text. */
function firstSentence(item: Item | undefined): string | undefined {
  // Wrapped lines are one sentence: spaces collapsed before looking for its end.
  const intro = item && all(item, "intro")[0]?.element.textContent?.replace(/\s+/g, " ").trim();
  return intro?.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? intro;
}

function useFocus() {
  const ctx = usePageContext();
  const client = useQueryClient();
  const focus = useQuery({
    queryKey: ["focus"],
    queryFn: async () => (await post({ action: "focus" })).file as string | null,
    enabled: !!ctx.local,
  });
  const set = useMutation({
    mutationFn: async (file: string | null) => (await post({ action: "focus", file })).file as string | null,
    onSuccess: (file) => {
      client.setQueryData(["focus"], file);
      client.invalidateQueries({ queryKey: ["page", ctx.site] });
    },
  });
  return { focus: focus.data ?? null, set };
}

// the draft

function DraftCard({ draft, focusTitle }: { draft: Item; focusTitle?: string }) {
  const prompts = items(draft, "prompt");
  const open = prompts.filter((p) => !has(p, "answer")).length;
  const notes = items(draft, "annotation").length;
  return (
    <section className={`${section} border-amber-300`}>
      <p className={heading}>The draft: the agent's proposal, waiting on you</p>
      <HyperLink href="draft/" className="block text-xl font-semibold text-sky-800 hover:underline">
        {text(draft, "title")}
      </HyperLink>
      {firstSentence(draft) && <p className="text-stone-700">{firstSentence(draft)}</p>}
      <p className="text-sm text-stone-600">
        {prompts.length === 0 ? "No prompts" : open === 0 ? "Every prompt answered" : `${open} of ${prompts.length} prompts open`}
        {" · "}
        {notes === 0 ? "no notes yet" : `${notes} ${notes === 1 ? "note" : "notes"} from you`}
      </p>
      {/* Beside the draft, not what it answers: a draft doesn't say which lens it answers (damask). */}
      {focusTitle && <p className="text-xs text-stone-500">Your focus, held while the draft is up: {focusTitle}</p>}
    </section>
  );
}

// the lenses, and the focus

interface Lens {
  title: string;
  file: string;
  url: string;
  count: string;
}

function Lenses({ lenses, firstCommit, lead }: { lenses: Lens[]; firstCommit?: string; lead: boolean }) {
  const ctx = usePageContext();
  const { focus, set } = useFocus();
  const [handed, setHanded] = useState<string | undefined>();
  // The first sentence of each lens's intro, from its own page.
  const pages = useQueries({ queries: lenses.map((l) => pageQuery(ctx.site, l.url)) });
  const headTowards = async (lens: Lens) => {
    const line = `Here's where I'd like to head today: \`${lens.file}\``;
    set.mutate(lens.file);
    try {
      await navigator.clipboard.writeText(line);
      setHanded(`Copied for the chat: ${line}`);
    } catch {
      setHanded(`For the chat: ${line}`);
    }
  };
  return (
    <section className={section}>
      <p className={heading}>
        {lead ? "No draft. Your lenses: which one are we heading towards?" : "Your lenses"}
      </p>
      <ul className="space-y-2">
        {lenses.map((lens, i) => {
          const isFocus = lens.file === focus;
          return (
            <li key={lens.file} className={`rounded p-2 ${isFocus ? "bg-amber-50 ring-1 ring-amber-300" : ""}`}>
              <div className="flex flex-wrap items-baseline gap-2">
                <HyperLink href={lens.url} className="font-medium text-sky-800 hover:underline">{lens.title}</HyperLink>
                <span className="text-xs text-stone-500">{lens.count}</span>
                <NotesWaiting file={lens.file} />
                {isFocus && <span className="rounded bg-amber-200 px-1.5 text-xs font-semibold text-amber-900">focus</span>}
                {/* The focus holds while a draft is up (damask). */}
                {lead && isFocus && <button type="button" className={button} onClick={() => set.mutate(null)}>clear</button>}
                {lead && !isFocus && (
                  <button type="button" className={button} onClick={() => headTowards(lens)}>head towards this</button>
                )}
              </div>
              {firstSentence(pages[i]?.data?.page.main) && (
                <p className="text-sm text-stone-600">{firstSentence(pages[i].data!.page.main)}</p>
              )}
            </li>
          );
        })}
      </ul>
      {set.error && <p className="text-xs text-rose-700">{set.error.message}</p>}
      {handed && <p className="font-mono text-xs text-emerald-700">{handed}</p>}
      <NewLens firstCommit={firstCommit} />
    </section>
  );
}

// waiting on the agent

function Waiting({ home }: { home: Item }) {
  const seen = new Set<string>();
  const noted = items(home, "plan").filter((p) => {
    const url = text(p, "url") ?? "";
    if (!has(p, "noteCount") || seen.has(url)) return false;
    seen.add(url);
    return true;
  });
  if (!noted.length) return null;
  return (
    <section className={section}>
      <p className={heading}>Waiting on the agent: plans you said matter now</p>
      <ul className="space-y-1">
        {noted.map((p) => (
          <li key={text(p, "url")} className="flex gap-2">
            <HyperLink href={text(p, "url") ?? ""} className="text-sky-800 hover:underline">{text(p, "title")}</HyperLink>
            <span className="text-xs text-stone-500">{text(p, "noteCount")} notes</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// the views

/**
 * What's thought now, one facet each, with each view's sentence: read before a change,
 * so it stays in sight while a draft is up, ahead of the reference (Jeff, 2026-12-17).
 */
function Views({ home }: { home: Item }) {
  const views = items(home, "snapshot");
  if (!views.length) return null;
  return (
    <section className={section}>
      <p className={heading}>
        Views: what we think now, one facet each <HyperLink href="snapshots/" className="ml-1 font-normal text-sky-800 hover:underline">all</HyperLink>
      </p>
      <ul className="space-y-1.5 text-sm">
        {views.map((v, i) => {
          const since = text(v, "sinceCount");
          return (
            <li key={i}>
              <HyperLink href={text(v, "url") ?? ""} className="font-medium text-sky-800 hover:underline">{text(v, "title")}</HyperLink>
              <span className="ml-2 text-xs text-stone-500">
                at <code>{text(v, "at")}</code>
                {since && since !== "0" && <span className="ml-1 rounded bg-amber-100 px-1 text-amber-900">{since} added since touch it</span>}
              </span>
              <p className="text-stone-600">{text(v, "snapshotView")}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// the reference

function Reference({ home, firstCommit }: { home: Item; firstCommit?: string }) {
  const ctx = usePageContext();
  const client = useQueryClient();
  const guesses = items(home, "openGuess");
  const [chosen, setChosen] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [intro, setIntro] = useState("");
  const make = useMutation({
    mutationFn: async () => {
      const created = await post({ action: "create", name, intro, firstCommit });
      for (const i of chosen) {
        const g = guesses[i];
        await post({
          action: "append",
          lens: { file: created.file },
          planName: text(g, "plan") ?? "",
          entry: { kind: "Guess", title: text(g, "title") ?? "" },
          firstCommit,
        });
      }
      return created.file as string;
    },
    onSuccess: () => {
      setChosen([]);
      setName("");
      setIntro("");
      client.invalidateQueries({ queryKey: ["page", ctx.site] });
    },
  });
  return (
    <section className={section}>
      <p className={heading}>Reference: what lenses are made from</p>
      {guesses.length > 0 && (
        <div className="space-y-1">
          <p className="text-sm font-medium">Open guesses</p>
          <ul className="space-y-0.5 text-sm">
            {guesses.map((g, i) => (
              <li key={i} className="flex items-baseline gap-2">
                {ctx.local && (
                  <input
                    type="checkbox"
                    checked={chosen.includes(i)}
                    onChange={(e) => setChosen(e.target.checked ? [...chosen, i] : chosen.filter((c) => c !== i))}
                  />
                )}
                <HyperLink href={text(g, "url") ?? ""} className="text-sky-800 hover:underline">{text(g, "title")}</HyperLink>
                <span className="text-xs text-stone-500">in {text(g, "plan")}</span>
              </li>
            ))}
          </ul>
          {chosen.length > 0 && (
            <form
              className="max-w-2xl space-y-1 rounded border border-amber-300 bg-amber-50 p-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim()) make.mutate();
              }}
            >
              <p className="text-xs text-amber-900">A lens of these {chosen.length}: what do they share?</p>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Its name"
                className="w-full rounded border border-stone-300 bg-white px-2 py-1"
              />
              <textarea
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                rows={2}
                placeholder="What they seem to be constellating around."
                className="w-full rounded border border-stone-300 bg-white p-2 font-mono text-sm"
              />
              {make.error && <p className="text-xs text-rose-700">{make.error.message}</p>}
              <button type="submit" className={primary} disabled={make.isPending || !name.trim()}>make a lens of these</button>
            </form>
          )}
          {make.isSuccess && <p className="text-xs text-emerald-700">Made {make.data}.</p>}
        </div>
      )}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {items(home, "list").map((l) => (
          <li key={text(l, "url")}>
            <HyperLink href={text(l, "url") ?? ""} className="text-sky-800 hover:underline">{text(l, "title")}</HyperLink>{" "}
            <span className="text-xs text-stone-500">{all(l, "count")[0]?.element.textContent?.trim()}</span>
          </li>
        ))}
      </ul>
      <details className="text-sm">
        <summary className="cursor-pointer text-stone-500">The site's home, as phoropter serves it</summary>
        <div className="mt-2"><GenericItem item={home} /></div>
      </details>
    </section>
  );
}

/** "3 items", or what the page says instead, like "notes only" (pongee). */
function countOf(lens: Item): string {
  const shown = all(lens, "itemCount")[0]?.element.textContent?.trim() ?? "";
  const n = text(lens, "itemCount") ?? "";
  return shown && !/^\d+$/.test(shown) ? shown : `${n} ${n === "1" ? "item" : "items"}`;
}

function Receded({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group rounded-lg border border-dashed border-stone-300 p-2">
      <summary className="cursor-pointer px-2 text-sm text-stone-500">{label}</summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}

// the page

function Work({ item }: RendererProps) {
  const ctx = usePageContext();
  const draft = useQuery({ ...pageQuery(ctx.site, "draft/"), retry: false, enabled: !!ctx.local });
  const lensesPage = useQuery({ ...pageQuery(ctx.site, "lenses/"), enabled: !!ctx.local });
  const { focus } = useFocus();
  const draftItem = draft.data && draft.data.status < 400 && draft.data.page.kind === "draft"
    ? draft.data.page.main
    : undefined;
  const lensesMain = lensesPage.data?.page.main;
  const firstCommit = lensesMain ? text(lensesMain, "firstCommit") : undefined;
  const lenses: Lens[] = (lensesMain ? items(lensesMain, "lens") : [])
    .map((l) => ({
      title: text(l, "title") ?? "",
      file: text(l, "file") ?? "",
      url: `lenses/${text(l, "url") ?? ""}`,
      count: countOf(l),
    }))
    .filter((l) => isLensFile(l.file));
  const focusTitle = lenses.find((l) => l.file === focus)?.title;

  if (!ctx.local) return <GenericItem item={item} />;
  return (
    <div className="max-w-4xl space-y-4">
      {draftItem && <DraftCard draft={draftItem} focusTitle={focusTitle} />}
      {draftItem
        ? (
          <>
            <Waiting home={item} />
            <Views home={item} />
            {/* With a draft up, the lenses and the reference recede, one click open (damask). */}
            <Receded label={`Your lenses (${lenses.length})${focusTitle ? ` · focus: ${focusTitle}` : ""}`}>
              <Lenses lenses={lenses} firstCommit={firstCommit} lead={false} />
            </Receded>
            <Receded label="Reference">
              <Reference home={item} firstCommit={firstCommit} />
            </Receded>
          </>
        )
        : (
          <>
            <Lenses lenses={lenses} firstCommit={firstCommit} lead />
            <Waiting home={item} />
            <Views home={item} />
            <Reference home={item} firstCommit={firstCommit} />
          </>
        )}
    </div>
  );
}

register("page:home", { id: "work", label: "the work", component: Work });
