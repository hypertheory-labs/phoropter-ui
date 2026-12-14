// Settings live in a file, not the browser: a packaged app's port (and so its origin)
// changes every launch, and over ssh the browser is on another machine (cambric).

export interface Bookmark {
  id: string;
  title: string;
  url: string;
}

export interface Settings {
  bookmarks: Bookmark[];
  /** The renderer chosen for each property name. */
  renderers: Record<string, string>;
  /** Who a note says wrote it: git's user.name, or $USER, the first time (dimity). */
  author?: string;
  /** The lens "+ lens" offers first: the last one added to (chiffon). */
  lastLens?: string;
  /** "system" when absent (velveteen). */
  theme?: "system" | "light" | "dark";
}

// No bookmarks by default: the app is for the work here (percaline). One added to the
// settings file by hand still shows as a tab.
const defaults: Settings = {
  bookmarks: [],
  renderers: {},
};

export function settingsPath(): string {
  const base = Deno.env.get("XDG_CONFIG_HOME") ?? `${Deno.env.get("HOME")}/.config`;
  return `${base}/phoropter-ui/settings.json`;
}

export async function readSettings(path = settingsPath()): Promise<Settings> {
  try {
    const stored = JSON.parse(await Deno.readTextFile(path)) as Partial<Settings>;
    return {
      bookmarks: stored.bookmarks ?? defaults.bookmarks,
      renderers: stored.renderers ?? {},
      author: stored.author,
      lastLens: stored.lastLens,
      theme: stored.theme,
    };
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return structuredClone(defaults);
    throw e;
  }
}

export async function writeSettings(settings: Settings, path = settingsPath()): Promise<void> {
  await Deno.mkdir(path.slice(0, path.lastIndexOf("/")), { recursive: true });
  const tmp = `${path}.tmp`;
  await Deno.writeTextFile(tmp, JSON.stringify(settings, null, 2) + "\n");
  await Deno.rename(tmp, path);
}

/** The page with the saved theme on `<html>`, so the first paint is right on any port
 * (boucle): the browser's storage is per origin, and the packaged app's port moves. */
export async function themed(html: string): Promise<string> {
  const theme = (await readSettings()).theme ?? "system";
  return html.replace(/<html\b([^>]*)>/, (_, attrs: string) =>
    `<html${attrs.replace(/\s*data-theme="[^"]*"/, "")} data-theme="${theme}">`);
}
