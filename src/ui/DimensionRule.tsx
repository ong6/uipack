import type { ReactNode } from "react";
import { classes } from "./links";

export interface DimensionRuleProps {
  /** A short measure or name set in a gap in the line. */
  label?: ReactNode;
  className?: string;
}

/**
 * The dimension line of a drawing: a hairline with a tick at each end. It opens a main section where
 * a page would otherwise draw a plain hairline. It takes the text colour, so it also works on a dark
 * band. Without a label it is hidden from screen readers.
 */
export function DimensionRule({ label, className }: DimensionRuleProps) {
  const labelled = label !== undefined && label !== null && label !== "";
  return (
    <div
      className={classes("uipack-dimension", className)}
      data-labelled={labelled ? "" : undefined}
      aria-hidden={labelled ? undefined : true}
    >
      {labelled ? <span className="uipack-dimension__label">{label}</span> : null}
    </div>
  );
}
