import type { ElementType, ReactNode } from "react";
import { classes, UiAnchor, type UiLink } from "./links";
import { CELLS, ongSites, sheetOf, type Site } from "./sites";

export interface TitleBlockProps {
  /** The set, up to four sites in sheet order. Default: `ongSites`. A set of one gets no sheet number and no mark. */
  sites?: readonly Site[];
  /** The id of the site the reader is on. */
  current: string;
  /** Who made it. */
  drawnBy: ReactNode;
  /** Printed as given. Leave it out where a page has no date. */
  date?: ReactNode;
  /** The site's own footer links. */
  links?: readonly UiLink[];
  /** The legal line. */
  note?: ReactNode;
  /** The framework's link component, for the links that stay on the site. */
  linkAs?: ElementType;
  /** Anything else the footer holds, such as a site map. It gets a strip of its own under the title row. */
  children?: ReactNode;
  /** `div` when a `<footer>` is already around it. Default `footer`. */
  as?: "footer" | "div";
  className?: string;
}

/**
 * The site footer, drawn as an engineering drawing's title block: the sheet's title, who drew it, the
 * date and sheet number, and the mark, large, whose cells link to the other sheets of the set.
 *
 * It lays itself out from its own width, so it works in a wide footer and in a text column. Colours,
 * faces and corners are roles, so it takes the look of the site it is on. It suits a site that looks
 * like a drawing; a site with a footer of its own adds a `SiteSet` to it instead.
 */
export function TitleBlock({
  sites = ongSites,
  current,
  drawnBy,
  date,
  links = [],
  note,
  linkAs,
  children,
  as: Root = "footer",
  className,
}: TitleBlockProps) {
  const sheet = sheetOf(sites, current);
  const many = sites.length > 1;
  return (
    <Root className={classes("uipack-titleblock", className)}>
      <div className="uipack-titleblock__frame">
        <div className="uipack-titleblock__plan">
          <dl className="uipack-titleblock__title">
            <Entry name="Title">{sheet.site.name}</Entry>
          </dl>
          <dl className="uipack-titleblock__facts">
            <Entry name="Drawn by">{drawnBy}</Entry>
            {date ? <Entry name="Date">{date}</Entry> : null}
            {many ? (
              <Entry name="Sheet">
                {sheet.number} of {sites.length}
              </Entry>
            ) : null}
          </dl>
          {many ? <SheetMark sites={sites} current={current} /> : null}
        </div>
        {children ? <div className="uipack-titleblock__body">{children}</div> : null}
        {links.length || note ? (
          <div className="uipack-titleblock__foot">
            {links.length ? (
              <nav aria-label="Footer">
                <ul className="uipack-titleblock__links" role="list">
                  {links.map((link) => (
                    <li key={link.href + link.label}>
                      <UiAnchor link={link} as={linkAs} />
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            {note ? <div className="uipack-titleblock__note">{note}</div> : null}
          </div>
        ) : null}
      </div>
    </Root>
  );
}

/** One cell of the block: a small caption over its value. The space keeps "Sheet 2 of 4" readable as plain text. */
function Entry({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="uipack-titleblock__cell">
      <dt>{name}</dt> <dd>{children}</dd>
    </div>
  );
}

/** The mark, large. Each cell carries its sheet's number and a short leader to its name. */
function SheetMark({ sites, current }: { sites: readonly Site[]; current: string }) {
  return (
    <nav className="uipack-titleblock__set" aria-label="Sheets in this set">
      <ol role="list">
        {CELLS.map((cell) => {
          const site = sites[cell];
          if (!site)
            return (
              <li key={cell} aria-hidden="true">
                <span className="uipack-titleblock__sheet">
                  <span className="uipack-titleblock__box" data-empty="" />
                </span>
              </li>
            );
          const inside = (
            <>
              <span className="uipack-titleblock__box">
                <span className="uipack-ui-sr">Sheet </span>
                {cell + 1}
              </span>{" "}
              <span className="uipack-titleblock__name">{site.name}</span>
            </>
          );
          return (
            <li key={cell}>
              {site.id === current ? (
                <span className="uipack-titleblock__sheet" aria-current="page">
                  {inside}
                </span>
              ) : (
                <a className="uipack-titleblock__sheet" href={site.href}>
                  {inside}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
