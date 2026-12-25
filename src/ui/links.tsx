import type { ElementType, ReactNode } from "react";

/** Joins class names, leaving out the empty ones. */
export const classes = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

export interface UiLink {
  label: string;
  href: string;
  /** Leaves the site: opens a new tab, with an arrow after the label. */
  external?: boolean;
}

/**
 * One link of a header or footer. A link inside the site uses `as` (a framework's link component);
 * one that leaves it is always a plain anchor.
 */
export function UiAnchor({
  link: { label, href, external },
  as: Anchor = "a",
  className,
  current,
}: {
  link: UiLink;
  as?: ElementType;
  className?: string;
  current?: boolean;
}): ReactNode {
  if (external)
    return (
      <a className={className} href={href} target="_blank" rel="noopener noreferrer">
        {label}
        <span className="uipack-ui-out" aria-hidden="true">
          ↗
        </span>
        <span className="uipack-ui-sr"> (opens in a new tab)</span>
      </a>
    );
  return (
    <Anchor className={className} href={href} aria-current={current ? "page" : undefined}>
      {label}
    </Anchor>
  );
}
