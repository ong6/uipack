import { useId, type ReactNode } from "react";
import { DimensionRule } from "./DimensionRule";
import { classes } from "./links";

export interface SectionProps {
  /** Makes the section a link target. */
  id?: string;
  title: ReactNode;
  /** A few words over the title: a kind or a place, not a second title. */
  eyebrow?: ReactNode;
  /** What to know before the content. It sits beside the title where there is room. */
  note?: ReactNode;
  /** Opens the section with a `DimensionRule`. Default false. */
  rule?: boolean;
  /** The heading's level. Default 2. */
  level?: 2 | 3 | 4;
  className?: string;
  children?: ReactNode;
}

/** A page section named by its heading: an optional dimension line, the title with its note, then the content. */
export function Section({ id, title, eyebrow, note, rule = false, level = 2, className, children }: SectionProps) {
  const auto = useId();
  const titleId = `${id ?? auto}-title`;
  const Heading = `h${level}` as "h2" | "h3" | "h4";
  return (
    <section id={id} className={classes("uipack-section", className)} data-level={level} aria-labelledby={titleId}>
      {rule ? <DimensionRule /> : null}
      <div className="uipack-section__head">
        <div className="uipack-section__row" data-note={note ? "" : undefined}>
          <div>
            {eyebrow ? <p className="uipack-section__eyebrow">{eyebrow}</p> : null}
            <Heading id={titleId} className="uipack-section__title">
              {title}
            </Heading>
          </div>
          {note ? <div className="uipack-section__note">{note}</div> : null}
        </div>
      </div>
      {children}
    </section>
  );
}
