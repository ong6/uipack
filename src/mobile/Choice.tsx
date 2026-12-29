"use client";
import { type ReactNode, useId } from "react";
import { classes } from "../ui/links";

export interface ChoiceProps<T extends string> {
  /** The question. On screen with `showLabel`, else for a screen reader. */
  label: string;
  showLabel?: boolean;
  /** Nothing is chosen while this is none of the options. */
  value: T | null;
  /** Two to four short options. More are a `PickRow` or a list. */
  options: readonly (readonly [T, string])[];
  /** Every tap, one on the option already chosen included: confirming a guess is an answer too. */
  onPick: (value: T) => void;
  className?: string;
}
/**
 * One of a few, all in view. Equal parts of one row while the words fit, and a row each when they do not.
 * Native radio buttons, so arrow keys and a screen reader work as everywhere.
 */
export function Choice<T extends string>({ label, showLabel, value, options, onPick, className }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className={classes("uipack-choice", className)}>
      <legend data-hidden={!showLabel || undefined}>{label}</legend>
      <div>
        {options.map(([v, words]) => (
          <label key={v}>
            <input
              type="radio"
              name={name}
              value={v}
              checked={v === value}
              onChange={() => onPick(v)}
              onClick={() => v === value && onPick(v)}
            />
            <span>{words}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export interface PictureChoiceProps<T extends string> {
  label: string;
  value: T | null;
  /** Each with its name: under the picture with `showWords`, else for a screen reader. */
  options: readonly (readonly [T, string, ReactNode])[];
  onPick: (value: T) => void;
  showWords?: boolean;
  className?: string;
}
/** One of up to a dozen pictures, in as many columns as fit. Native radio buttons too. */
export function PictureChoice<T extends string>({ label, value, options, onPick, showWords, className }: PictureChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className={classes("uipack-pictures", className)}>
      <legend>{label}</legend>
      <div>
        {options.map(([v, words, picture]) => (
          <label key={v}>
            <input type="radio" name={name} value={v} checked={v === value} onChange={() => onPick(v)} />
            <span aria-hidden="true">{picture}</span>
            <span data-hidden={!showWords || undefined}>{words}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
