import { classes } from "./links";
import { Mark } from "./SiteMark";
import { CELLS, indexOfSite, ongSites, type Site } from "./sites";

export interface SiteSetProps {
  /** Every site of the set, in order. Default: `ongSites`. The mark has four cells, so a fifth site gets no mark. */
  sites?: readonly Site[];
  /** The id of the site the reader is on. */
  current: string;
  /** Whose sites they are. Leave it out where the footer already has the name. */
  by?: string;
  /** Where the name links to. */
  href?: string;
  /** The element around the row. Default `div`: the row sits in a footer the site already has. */
  as?: "div" | "footer" | "nav" | "section";
  className?: string;
}

const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/**
 * One row for a site's own footer that says which sites belong together: "One of four sites by …", then
 * each site with its cell of the mark. The current site is not a link. It has no box and no fill, and
 * takes the footer's face and colour. A set of one says only whose it is.
 */
export function SiteSet({ sites = ongSites, current, by, href, as: Root = "div", className }: SiteSetProps) {
  const name = by ? href ? <a href={href}>{by}</a> : by : null;
  const many = sites.length > 1;
  if (!many && !name) return null;
  const here = many ? indexOfSite(sites, current) : 0;
  return (
    <Root className={classes("uipack-siteset", className)}>
      <p className="uipack-siteset__by">
        {many ? `One of ${NUMBERS[sites.length] ?? sites.length} sites` : null}
        {name ? (
          <>
            {many ? " by " : "By "}
            {name}
          </>
        ) : null}
      </p>
      {many ? (
        <ul className="uipack-siteset__sites" role="list">
          {sites.map((site, index) => {
            const cell = CELLS[index];
            const inside = (
              <>
                {cell === undefined ? null : (
                  <Mark cell={cell} dot={index === here ? "var(--ui-accent-fill)" : undefined} size={16} />
                )}
                {site.name}
              </>
            );
            return (
              <li key={site.id}>
                {index === here ? (
                  <span className="uipack-siteset__site" aria-current="page">
                    {inside}
                  </span>
                ) : (
                  <a className="uipack-siteset__site" href={site.href} aria-label={site.label}>
                    {inside}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </Root>
  );
}
