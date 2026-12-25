import type { ElementType, ReactNode } from "react";
import { classes, UiAnchor, type UiLink } from "./links";

export interface SiteHeaderLink extends UiLink {
  /** The page the reader is on. */
  current?: boolean;
}

export interface SiteHeaderProps {
  /** The site's name, with its `SiteMark` if it has one: the mark is always drawn before the name. */
  brand: ReactNode;
  homeHref: string;
  links: readonly SiteHeaderLink[];
  /** Controls at the end of the bar: a search button, a theme toggle. */
  actions?: ReactNode;
  /** The framework's link component, for the home link and the links that stay on the site. */
  linkAs?: ElementType;
  className?: string;
}

/**
 * The bar at the top of a site: the home link, the main links and the controls. It stays at the top
 * of the window. On a phone the links take a row of their own, which scrolls sideways and leaves with
 * the page, so there is no menu to open and nothing here needs JavaScript.
 */
export function SiteHeader({ brand, homeHref, links, actions, linkAs, className }: SiteHeaderProps) {
  const Home = linkAs ?? "a";
  return (
    <header className={classes("uipack-siteheader", className)}>
      <div className="uipack-siteheader__bar">
        <Home className="uipack-siteheader__home" href={homeHref}>
          {brand}
        </Home>
        {links.length ? (
          <nav className="uipack-siteheader__nav" aria-label="Main">
            <ul role="list">
              {links.map((link) => (
                <li key={link.href + link.label}>
                  <UiAnchor link={link} as={linkAs} current={link.current} />
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {actions ? <div className="uipack-siteheader__actions">{actions}</div> : null}
      </div>
    </header>
  );
}
