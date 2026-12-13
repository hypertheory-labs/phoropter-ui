// Renderers are registered by the property an item sits under (cambric): `entry`,
// `anchor`, `view`… Items have no itemtype, so that name is the key. Each name can have
// several; the one chosen is remembered in settings. The page's own item is keyed
// `page:<kind>`, and the header's `(header)`, as the profile writes it.

import type { ComponentType } from "react";
import type { Item } from "../microdata/microdata.ts";
import { useSaveSettings, useSettings } from "../app/api.ts";

export interface RendererProps {
  item: Item;
  /** The property name the item sits under. */
  name: string;
}

export interface Renderer {
  id: string;
  label: string;
  component: ComponentType<RendererProps>;
}

const registry = new Map<string, Renderer[]>();
let fallback: Renderer | undefined;

export function register(names: string | string[], renderer: Renderer) {
  for (const name of [names].flat()) registry.set(name, [...(registry.get(name) ?? []), renderer]);
}

/** The renderer for anything with none of its own: every property, as it is. */
export function registerFallback(renderer: Renderer) {
  fallback = renderer;
}

export function renderersFor(name: string): Renderer[] {
  return [...(registry.get(name) ?? []), ...(fallback ? [fallback] : [])];
}

export function ItemView({ item, name }: RendererProps) {
  const { data: settings } = useSettings();
  const save = useSaveSettings();
  const options = renderersFor(name);
  const chosen = options.find((r) => r.id === settings?.renderers[name]) ?? options[0];
  if (!chosen) return null;
  const Component = chosen.component;
  const id = item.element.getAttribute("id") ?? undefined;
  return (
    <div id={id} className="group/item relative scroll-mt-16" data-prop={name}>
      {options.length > 1 && settings && (
        <select
          aria-label={`Renderer for ${name}`}
          title={`How to draw "${name}"`}
          className="absolute -top-2 right-0 z-10 rounded border border-stone-300 bg-white px-1 text-[10px] text-stone-500 opacity-0 group-hover/item:opacity-100 focus:opacity-100"
          value={chosen.id}
          onChange={(e) =>
            save.mutate({ ...settings, renderers: { ...settings.renderers, [name]: e.target.value } })}
        >
          {options.map((r) => <option key={r.id} value={r.id}>{name}: {r.label}</option>)}
        </select>
      )}
      <Component item={item} name={name} />
    </div>
  );
}
