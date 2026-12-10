import type { ReactNode } from "react";
import { cx, fail } from "./format";

/* Sorter: pick one item and see which bin it belongs in, and why. Plain
   markup with no hooks: the items are a native radio group, and article.css
   highlights the chosen item's bin and shows its answer with :has(), keyed by
   the data-n and data-bin positions below, so renderToStaticMarkup output
   works with JavaScript off. Without :has() the radios stay native and every
   answer shows. The class contract is in docs/article.md. */

export interface SorterBin {
  /** Unique within the sorter; items name it in `bin`. */
  id: string;
  label: ReactNode;
  /** One short line under the label. */
  note?: ReactNode;
}

export interface SorterItem {
  /** Unique within the sorter; part of the radio's id (`<sorter id>-<item id>`). */
  id: string;
  /** The radio's label. */
  label: ReactNode;
  /** The id of the bin it belongs in. */
  bin: string;
  /** Why it belongs there: shown under the bin's name when the item is chosen. */
  why: ReactNode;
}

export type SorterHeadingLevel = 2 | 3 | 4 | 5 | 6 | "none";

export interface SorterProps {
  /** Scopes the radio group's name and every id inside; unique on the page. Letters, digits, - and _. */
  id: string;
  /** The group's name, e.g. "Where does this need go?". Drawn uppercase; names the radio group. */
  label: ReactNode;
  /** One short line under the label, e.g. "Pick a need to see where it belongs." */
  note?: ReactNode;
  /** The destinations, 2 to 5. */
  bins: SorterBin[];
  /** The things to sort, 3 to 9. */
  items: SorterItem[];
  /** The item chosen at first. Default: the first. */
  defaultItem?: string;
  /** The label's element: "none" (default) a `p`, out of the outline like the other parts' labels; a number, that heading. */
  headingLevel?: SorterHeadingLevel;
  /** Break out of the text column to the figure slot (`--uipack-article-wide`), like a wide NoteCluster. */
  wide?: boolean;
  className?: string;
}

/** The stylesheet has one rule per position, so these are hard limits. */
const SORTER_LIMITS = { bins: [2, 5], items: [3, 9] } as const;

const ID = /^[A-Za-z][\w-]*$/;
const present = (node: ReactNode) => node != null && node !== false && node !== "";

export function Sorter({ id, label, note, bins, items, defaultItem, headingLevel = "none", wide, className }: SorterProps) {
  if (!id || !ID.test(id))
    fail("Sorter", `\`id\` must start with a letter and use only letters, digits, - and _ (got "${id ?? ""}")`);
  const part = `Sorter "${id}"`;
  if (!present(label)) fail(part, "give it a `label`");
  const [minBins, maxBins] = SORTER_LIMITS.bins;
  const [minItems, maxItems] = SORTER_LIMITS.items;
  if (!bins || bins.length < minBins || bins.length > maxBins)
    fail(part, `give it ${minBins} to ${maxBins} bins (got ${bins?.length ?? 0})`);
  if (!items || items.length < minItems || items.length > maxItems)
    fail(part, `give it ${minItems} to ${maxItems} items (got ${items?.length ?? 0})`);

  const binIndex = new Map<string, number>();
  bins.forEach((bin, i) => {
    if (!bin?.id || !ID.test(bin.id)) fail(part, `bin ${i} needs an \`id\` of letters, digits, - and _`);
    if (binIndex.has(bin.id)) fail(part, `two bins share the id "${bin.id}"`);
    if (!present(bin.label)) fail(part, `bin "${bin.id}" needs a \`label\``);
    binIndex.set(bin.id, i + 1);
  });
  const itemIds = new Set<string>();
  items.forEach((item, i) => {
    if (!item?.id || !ID.test(item.id)) fail(part, `item ${i} needs an \`id\` of letters, digits, - and _`);
    if (itemIds.has(item.id)) fail(part, `two items share the id "${item.id}"`);
    itemIds.add(item.id);
    if (!present(item.label)) fail(part, `item "${item.id}" needs a \`label\``);
    if (!binIndex.has(item.bin))
      fail(part, `item "${item.id}" names bin "${item.bin}", which is not one of: ${bins.map((b) => b.id).join(", ")}`);
    if (!present(item.why)) fail(part, `item "${item.id}" needs a \`why\``);
  });
  const chosen = defaultItem ?? items[0].id;
  if (!itemIds.has(chosen)) fail(part, `\`defaultItem\` "${chosen}" is not one of the items`);
  if (headingLevel !== "none" && ![2, 3, 4, 5, 6].includes(headingLevel))
    fail(part, `\`headingLevel\` must be "none" or 2 to 6 (got ${String(headingLevel)})`);

  const Label = headingLevel === "none" ? "p" : (`h${headingLevel}` as "h3");
  const labelId = `${id}-label`;
  const answerId = (item: SorterItem) => `${id}-${item.id}-why`;

  return (
    <div id={id} className={cx("uipack-sorter", wide && "uipack-sorter--wide", className)}>
      <Label className="uipack-sorter__label" id={labelId}>
        {label}
      </Label>
      {present(note) ? <p className="uipack-sorter__note">{note}</p> : null}
      <div className="uipack-sorter__grid">
        <div className="uipack-sorter__items" role="radiogroup" aria-labelledby={labelId}>
          {items.map((item, i) => (
            // The radio sits inside its label, so focusing it never scrolls the page.
            <label className="uipack-sorter__item" key={item.id}>
              <input
                className="uipack-sorter__input"
                type="radio"
                name={id}
                id={`${id}-${item.id}`}
                value={item.id}
                defaultChecked={item.id === chosen}
                aria-describedby={answerId(item)}
                data-n={i + 1}
                data-bin={binIndex.get(item.bin)}
              />
              <span className="uipack-sorter__text">{item.label}</span>
            </label>
          ))}
        </div>
        <div className="uipack-sorter__board">
          <ul className="uipack-sorter__bins" role="list" data-bins={bins.length}>
            {bins.map((bin, i) => (
              <li className="uipack-sorter__bin" data-bin={i + 1} key={bin.id}>
                <span className="uipack-sorter__bin-label">{bin.label}</span>
                {present(bin.note) ? (
                  <>
                    {" "}
                    <span className="uipack-sorter__bin-note">{bin.note}</span>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="uipack-sorter__answers">
            {items.map((item, i) => {
              const bin = bins[binIndex.get(item.bin)! - 1];
              return (
                <div className="uipack-sorter__answer" id={answerId(item)} data-n={i + 1} key={item.id}>
                  <p className="uipack-sorter__answer-head">
                    <span className="uipack-sorter__answer-item">{item.label}</span>{" "}
                    <span className="uipack-sorter__answer-bin">{bin.label}</span>
                  </p>
                  <div className="uipack-sorter__why">{item.why}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
