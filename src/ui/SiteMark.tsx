import { markCells, type MarkCell } from "../marks";
import { classes } from "./links";
import { ongSites, sheetOf, type Site } from "./sites";

export interface SiteMarkProps {
  /** The set, up to four sites in sheet order. Default: `ongSites`. */
  sites?: readonly Site[];
  /** The id of the site the reader is on: the dot sits on its cell. */
  current: string;
  /** Width and height in px. Default 22. */
  size?: number;
  /** The dot hops in from the next cell once, when the page loads. Default true. */
  hop?: boolean;
  className?: string;
}

/**
 * The 2x2 mark, one cell per site, with the dot on the site the reader is on. It goes beside the
 * site's name inside the home link, and says nothing to a screen reader: the name does.
 *
 * The squares take the text colour and the dot the accent fill. The dot hops once more when the link
 * around it is pointed at or focused. The movement is CSS (ui.css), so the mark needs no JavaScript.
 */
export function SiteMark({ sites = ongSites, current, size = 22, hop = true, className }: SiteMarkProps) {
  const { cell } = sheetOf(sites, current);
  return <Mark cell={cell} dot="var(--ui-accent-fill)" size={size} hop={hop} className={className} />;
}

/** The mark itself, with its dot on `cell` in the colour `dot`. `SiteMark` and `SiteSet` draw it. */
export function Mark({
  cell,
  dot = "currentColor",
  size,
  hop = false,
  className,
}: {
  cell: MarkCell;
  dot?: string;
  size: number;
  hop?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={classes("uipack-sitemark", className)}
      data-hop={hop ? "" : undefined}
      // The drawing without the 3-unit margin of its 32-unit box, so its edge lines up with the text above and below it.
      viewBox="3 3 26 26"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {markCells(cell, dot)}
      </g>
    </svg>
  );
}
