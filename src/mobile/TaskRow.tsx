"use client";
import { type ReactNode, useRef } from "react";
import { classes } from "../ui/links";
import { CheckIcon } from "./icons";
import { useSwipe } from "./swipe";

/** A press sooner than this after the last one belongs to it: a double tap, not a change of mind. In ms. */
const TWICE = 400;

/** Does it or takes it back, once for each press that was meant. */
function useTask(done: boolean, onDone: (done: boolean) => void) {
  const last = useRef(-TWICE);
  const act = () => {
    const now = performance.now();
    const meant = now - last.current >= TWICE;
    last.current = now;
    if (meant) onDone(!done);
  };
  return act;
}

export interface TaskRowProps {
  title: ReactNode;
  /** A second line: how it stands, then what helps to find it. */
  note?: ReactNode;
  /** A picture or an icon before the words. It only helps to find the row, so a screen reader skips it. */
  lead?: ReactNode;
  /** The row opens this page, and its button does not. */
  href?: string;
  /** The same as a link, for a sheet. */
  onOpen?: () => void;
  done: boolean;
  /** Its button or a slide: `true` does it, `false` takes it back. */
  onDone: (done: boolean) => void;
  /** Names its button. Say what and which: "Water Basil". */
  doLabel: string;
  /** The same once it is done: "Undo watering Basil". */
  undoLabel: string;
  /** The words under the row while it slides. */
  slideText?: readonly [string, string];
  /** In the button before it is done. A tick takes its place. */
  icon?: ReactNode;
  /** It can be done, but nothing asks for it yet: the button is there and stays in the background. */
  quiet?: boolean;
  className?: string;
}
/**
 * A row for the one thing people do every day: its button does it here, with one tap, and so does a slide of the row.
 * Everywhere else it opens its page. Done, it stays where it is and the same button takes it back. Goes in a `List`.
 */
export function TaskRow({
  title,
  note,
  lead,
  href,
  onOpen,
  done,
  onDone,
  doLabel,
  undoLabel,
  slideText = ["Done", "Undo"],
  icon,
  quiet,
  className,
}: TaskRowProps) {
  const act = useTask(done, onDone);
  const { row, surface, on } = useSwipe(act);
  const words = (
    <>
      {lead && (
        <span className="uipack-lead" aria-hidden="true">
          {lead}
        </span>
      )}
      <span className="uipack-row__text">
        <span className="uipack-row__title">{title}</span>
        {note && <small>{note}</small>}
      </span>
    </>
  );
  return (
    <li
      ref={row}
      className={classes("uipack-task", className)}
      data-done={done || undefined}
      data-quiet={quiet || undefined}
      {...on}
    >
      <span className="uipack-task__under" aria-hidden="true">
        {/* Both, and swipe.ts says which when a slide starts: the word stays while the row turns to done. */}
        <span>
          {icon}
          <span>{slideText[0]}</span>
        </span>
        <span>
          <span>{slideText[1]}</span>
        </span>
      </span>
      <div ref={surface} className="uipack-task__surface">
        {href !== undefined ? (
          <a className="uipack-row" href={href} draggable={false}>
            {words}
          </a>
        ) : onOpen ? (
          <button type="button" className="uipack-row" onClick={onOpen}>
            {words}
          </button>
        ) : (
          <div className="uipack-row">{words}</div>
        )}
        <button type="button" className="uipack-task__do" data-act="" aria-label={done ? undoLabel : doLabel} onClick={act}>
          <span>
            {icon}
            <CheckIcon />
          </span>
        </button>
      </div>
    </li>
  );
}

export interface TaskButtonProps {
  done: boolean;
  /** `true` does it, `false` takes it back. */
  onDone: (done: boolean) => void;
  /** Its words before and after: "Water", "Undo watering". */
  doText: ReactNode;
  undoText: ReactNode;
  className?: string;
}
/** The same thing on the thing's own page, for the `ActionDock`: the main button, and once it is done a plain one. */
export function TaskButton({ done, onDone, doText, undoText, className }: TaskButtonProps) {
  const act = useTask(done, onDone);
  return (
    <button type="button" className={classes(done ? "uipack-btn" : "uipack-btn uipack-btn--primary", className)} onClick={act}>
      {done ? undoText : doText}
    </button>
  );
}
