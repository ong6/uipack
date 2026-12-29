"use client";
import { useId } from "react";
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
