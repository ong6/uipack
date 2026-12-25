// src/ui/sites.ts
var ongSites = [
  { id: "main", name: "Jun Xiong", href: "https://junxiong.dev" },
  { id: "notes", name: "Notes", href: "https://notes.junxiong.dev" },
  { id: "trading", name: "Trading", href: "https://trading.junxiong.dev" },
  { id: "ui", name: "UiPack", href: "https://ui.junxiong.dev", label: "UiPack, ui.junxiong.dev" }
];
var CELLS = [0, 1, 2, 3];
function indexOfSite(sites, current) {
  const index = sites.findIndex((site) => site.id === current);
  if (index < 0)
    throw new Error(`uipack/ui: no site has the id "${current}" (the ids are ${sites.map((site) => site.id).join(", ")}).`);
  return index;
}
function sheetOf(sites, current) {
  if (sites.length > CELLS.length)
    throw new Error(`uipack/ui: the mark has four cells, so a set holds up to four sites; this one has ${sites.length}.`);
  const index = indexOfSite(sites, current);
  return { site: sites[index], number: index + 1, cell: CELLS[index] };
}
export {
  CELLS,
  indexOfSite,
  ongSites,
  sheetOf
};
