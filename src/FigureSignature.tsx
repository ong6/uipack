import { createContext, type ReactNode } from "react";
import { markCells, type MarkCell } from "./marks";

/** Whose figures these are: what a signed figure's frame carries. */
export interface SignatureSite {
  /** The mark's cell that holds the dot, 0 to 3 in reading order. */
  cell: MarkCell;
  /** Where the signature links to. */
  href: string;
  /** The words beside the mark, drawn as written: a site's address. */
  label: string;
  /** Colour of the active cell's dot when it differs from the figure's own accent. */
  accent?: string;
}

export interface FigureSignatureProps {
  site: SignatureSite;
  children: ReactNode;
}

/** The site that signs the figures inside; none by default. */
export const SignatureContext = /*#__PURE__*/ createContext<SignatureSite | null>(null);

/**
 * Sign every Figure inside with a small mark and the site's address, at the bottom right of the
 * frame, in a strip of its own under the drawing. Off without this provider. A thumbnail
 * (`FigureLayoutWidthContext`), a slide and the open canvas stay unsigned. For a file, pass
 * `renderStatic` the same object as `signature`.
 */
export function FigureSignature({ site, children }: FigureSignatureProps) {
  return <SignatureContext.Provider value={site}>{children}</SignatureContext.Provider>;
}

/** The signature as a figure's frame draws it. */
export function Signature({ cell, href, label, accent }: SignatureSite) {
  return (
    <a className="uipack__signature" href={href}>
      {/* The mark without the 3-unit margin of its 32-unit box, as SiteMark draws it. */}
      <svg viewBox="3 3 26 26" width={16} height={16} aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          {markCells(cell, accent ?? "var(--uipack-accent)")}
        </g>
      </svg>
      {label}
    </a>
  );
}
