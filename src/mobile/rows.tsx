"use client";
import { type ReactNode, useId } from "react";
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
    {lead}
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
/** A row with a small whole number, one tap up or down. */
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
  const to = (next: number) => {
    if (next >= min && next <= max) onChange(next);
  };
  return (
    <li>
      <div className={classes("uipack-row", className)}>
        <Words {...text} />
        <span className="uipack-step" role="group" aria-label={label}>
          <button type="button" aria-label={fewer} aria-disabled={value - step < min} onClick={() => to(value - step)}>
            <MinusIcon />
          </button>
          <output>{value}</output>
          <button type="button" aria-label={more} aria-disabled={value + step > max} onClick={() => to(value + step)}>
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
