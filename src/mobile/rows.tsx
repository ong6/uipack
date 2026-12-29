"use client";
import { type MouseEvent, type ReactNode, useEffect, useId, useRef } from "react";
import { useLatest } from "../env";
import { classes } from "../ui/links";
import { MinusIcon, PlusIcon } from "./icons";

export interface ListProps {
  children: ReactNode;
  /** A heading above it, for one group of several. */
  title?: ReactNode;
  /** Names the list for a screen reader, when no heading above it does. */
  label?: string;
  className?: string;
}
/** Rows from edge to edge with a hairline between them. Holds the rows below, or any `<li>`. */
export function List({ children, title, label, className }: ListProps) {
  const id = useId();
  return (
    <>
      {title && (
        <h2 id={id} className="uipack-list-title">
          {title}
        </h2>
      )}
      {/* Safari drops the list from a <ul> without bullets, unless it says so. */}
      <ul role="list" className={classes("uipack-list", className)} aria-label={label} aria-labelledby={title ? id : undefined}>
        {children}
      </ul>
    </>
  );
}

interface RowText {
  title: ReactNode;
  /** A second line, in smaller type. */
  note?: ReactNode;
  /** A picture or an icon before the words. */
  lead?: ReactNode;
}
const Words = ({ title, note, lead }: RowText) => (
  <>
    {lead && <span className="uipack-lead">{lead}</span>}
    <span className="uipack-row__text">
      <span className="uipack-row__title">{title}</span>
      {note && <small>{note}</small>}
    </span>
  </>
);

export interface RowProps extends RowText {
  /** What it stands at, at the end of the row. */
  value?: ReactNode;
  /** Opens a page or a sheet: the row ends in a chevron. */
  onOpen?: () => void;
  /** The same as a link. */
  href?: string;
  /** Does something here and now: no chevron. */
  onAct?: () => void;
  /** Its words turn to the warning colour. For what deletes. */
  danger?: boolean;
  disabled?: boolean;
  className?: string;
}
/** One line of a list. With nothing to do it is plain text. */
export function Row({ value, onOpen, href, onAct, danger, disabled, className, ...text }: RowProps) {
  const body = (
    <>
      <Words {...text} />
      {value !== undefined && value !== null && <span className="uipack-row__value">{value}</span>}
    </>
  );
  const look = {
    className: classes("uipack-row", className),
    "data-sign": onOpen || href !== undefined ? "open" : undefined,
    "data-danger": danger || undefined,
  };
  return (
    <li>
      {href !== undefined ? (
        <a {...look} href={href}>
          {body}
        </a>
      ) : onOpen || onAct ? (
        <button type="button" {...look} disabled={disabled} onClick={onOpen ?? onAct}>
          {body}
        </button>
      ) : (
        <div {...look}>{body}</div>
      )}
    </li>
  );
}

export interface PickRowProps<T extends string> extends RowText {
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
  className?: string;
}
/** A row whose value is chosen from the phone's own list. */
export function PickRow<T extends string>({ value, options, onChange, className, ...text }: PickRowProps<T>) {
  return (
    <li>
      <label className={classes("uipack-row", className)} data-sign="pick">
        <Words {...text} />
        {/* The phone's list opens from anywhere on the row: the select lies over all of it, unseen. */}
        <span className="uipack-row__value" aria-hidden="true">
          {options.find(([v]) => v === value)?.[1]}
        </span>
        <select value={value} onChange={(e) => onChange(e.target.value as T)}>
          {options.map(([v, words]) => (
            <option key={v} value={v}>
              {words}
            </option>
          ))}
        </select>
      </label>
    </li>
  );
}

export interface SwitchRowProps extends RowText {
  /** Leave it out inside a form, and give `name` and `defaultChecked`. */
  checked?: boolean;
  defaultChecked?: boolean;
  name?: string;
  onChange?: (on: boolean) => void;
  className?: string;
}
/** A row that is on or off, at once. */
export function SwitchRow({ checked, defaultChecked, name, onChange, className, ...text }: SwitchRowProps) {
  return (
    <li>
      <label className={classes("uipack-row", className)}>
        <Words {...text} />
        <input
          type="checkbox"
          role="switch"
          name={name}
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={(e) => onChange?.(e.target.checked)}
        />
      </label>
    </li>
  );
}

export interface StepRowProps extends RowText {
  /** What is counted, for a screen reader: "Players". */
  label: string;
  value: number;
  min: number;
  max: number;
  /** How much one tap changes it. For a number that is far away, give a field instead. */
  step?: number;
  onChange: (value: number) => void;
  /** The names of its two buttons, for a screen reader. */
  fewer?: string;
  more?: string;
  className?: string;
}
/** Goes on while the finger stays down: after half a second, then about ten times a second. A tap is one step. */
function useHold(act: (by: number) => void) {
  const latest = useLatest(act);
  const timer = useRef(0);
  /** The finger has been counting, so letting go is not one more. */
  const held = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  return (by: number) => ({
    onPointerDown: () => {
      held.current = false;
      const go = () => {
        held.current = true;
        latest.current(by);
        timer.current = window.setTimeout(go, 90);
      };
      stop();
      timer.current = window.setTimeout(go, 500);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    // A long press opens a menu on Android, and the count would stop.
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
    onClick: (e: MouseEvent) => {
      // `detail` is 0 when a key pressed it.
      if (!held.current || !e.detail) latest.current(by);
      held.current = false;
    },
  });
}
/** A row with a small whole number. A tap is one up or down, and a button held down goes on. */
export function StepRow({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  fewer = "One fewer",
  more = "One more",
  className,
  ...text
}: StepRowProps) {
  // At its limit a button stays and does nothing, so it keeps the focus.
  const hold = useHold((by) => {
    if (value + by >= min && value + by <= max) onChange(value + by);
  });
  return (
    <li>
      <div className={classes("uipack-row", className)}>
        <Words {...text} />
        <span className="uipack-step" role="group" aria-label={label}>
          <button type="button" aria-label={fewer} aria-disabled={value - step < min} {...hold(-step)}>
            <MinusIcon />
          </button>
          <output>{value}</output>
          <button type="button" aria-label={more} aria-disabled={value + step > max} {...hold(step)}>
            <PlusIcon />
          </button>
        </span>
      </div>
    </li>
  );
}

export interface AnswerProps {
  children: ReactNode;
  /** The line that explains it. */
  note?: ReactNode;
  className?: string;
}
/** What the page has to say, first and largest: "2 to water", with the reason under it. */
export function Answer({ children, note, className }: AnswerProps) {
  return (
    <p className={classes("uipack-answer", className)}>
      <strong>{children}</strong>
      {note && <span>{note}</span>}
    </p>
  );
}

export interface LargeTitleProps extends AnswerProps {
  /** Whose page it is, small above the large words, when the bar's title is a name and the large words are how it stands. */
  over?: ReactNode;
}
/**
 * The page's largest words, which hand over to the bar: `AppBar` is clear and holds its title back until these have
 * scrolled under it. The bar's title is the page's `h1`, so what it says as well is not said twice to a screen reader.
 */
export function LargeTitle({ children, note, over, className }: LargeTitleProps) {
  const head = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = head.current!.closest(".uipack-mobile")?.querySelector<HTMLElement>(".uipack-appbar");
    if (!bar || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(
      ([{ intersectionRatio: seen }]) => {
        if (seen > 0.99) delete bar.dataset.under;
        else bar.dataset.under = seen ? "some" : "all";
      },
      { rootMargin: `-${bar.offsetHeight}px 0px 0px`, threshold: [0, 0.99] },
    );
    watch.observe(head.current!.querySelector(".uipack-large__over, strong")!);
    return () => {
      watch.disconnect();
      delete bar.dataset.under;
    };
  }, []);
  return (
    <div ref={head} className={classes("uipack-large", className)}>
      {over && (
        <p className="uipack-large__over" aria-hidden="true">
          {over}
        </p>
      )}
      <Answer note={note}>{over ? children : <span aria-hidden="true">{children}</span>}</Answer>
    </div>
  );
}

export interface FactsProps {
  /** What it is, and what it is here: `["Room", "Kitchen"]`. */
  items: readonly (readonly [ReactNode, ReactNode])[];
  className?: string;
}
/** A few things to read and not to press, so they do not look like rows. */
export function Facts({ items, className }: FactsProps) {
  return (
    <dl className={classes("uipack-facts", className)}>
      {items.map(([what, is], i) => (
        <div key={i}>
          <dt>{what}</dt>
          <dd>{is}</dd>
        </div>
      ))}
    </dl>
  );
}
