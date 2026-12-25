import type { MarkCell } from "../marks";

/** One sheet of a drawing set: a site, or a page of one site. */
export type Site = {
  /** What `current` names. */
  id: string;
  name: string;
  href: string;
  /** What a screen reader hears for its link, where the name alone could mean two places. Start it with `name`. */
  label?: string;
};

/** The author's four sites, in sheet order. The parts take any list like it. */
export const ongSites: readonly Site[] = [
  { id: "main", name: "Jun Xiong", href: "https://junxiong.dev" },
  { id: "notes", name: "Notes", href: "https://notes.junxiong.dev" },
  { id: "trading", name: "Trading", href: "https://trading.junxiong.dev" },
  { id: "ui", name: "UiPack", href: "https://ui.junxiong.dev", label: "UiPack, ui.junxiong.dev" },
];

/** The mark has four cells, so a set has at most four sheets. */
export const CELLS: readonly MarkCell[] = [0, 1, 2, 3];

/** Where the current site is in its list, from 0. A wrong id throws, and names the right ones. */
export function indexOfSite(sites: readonly Site[], current: string): number {
  const index = sites.findIndex((site) => site.id === current);
  if (index < 0)
    throw new Error(`uipack/ui: no site has the id "${current}" (the ids are ${sites.map((site) => site.id).join(", ")}).`);
  return index;
}

/** The current sheet: its site, its number from 1 and its cell in the mark. A list longer than the mark throws. */
export function sheetOf(sites: readonly Site[], current: string): { site: Site; number: number; cell: MarkCell } {
  if (sites.length > CELLS.length)
    throw new Error(`uipack/ui: the mark has four cells, so a set holds up to four sites; this one has ${sites.length}.`);
  const index = indexOfSite(sites, current);
  return { site: sites[index], number: index + 1, cell: CELLS[index] };
}
