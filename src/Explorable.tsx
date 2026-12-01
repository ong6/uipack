import { useId, useState, type ReactNode } from "react";
import { Figure, type FigureProps } from "./Figure";

export interface ExplorableParam {
  /** What the slider changes, in two to four words: "Steps in the chain". */
  label: string;
  min: number;
  max: number;
  /** Default 1. */
  step?: number;
  initial: number;
  /** How a value reads at the slider's ends and to a screen reader. Default: the number. */
  format?: (value: number) => string;
}

export interface ExplorableProps extends Omit<FigureProps, "children" | "narrow" | "footer" | "controls"> {
  param: ExplorableParam;
  /** The wide drawing at a value. Pure: the same value always draws the same picture. */
  render: (value: number) => ReactNode;
  /** The narrow drawing at a value. */
  renderNarrow?: (value: number) => ReactNode;
  /** The result in a few words, beside the slider: "chain succeeds 74%". */
  readout?: (value: number) => string;
  /** Motion controls, for a drawing that also moves on its own. Default false. */
  controls?: boolean;
}

/**
 * A figure with one parameter the reader drags: the drawing is a pure function of the value, and
 * the frame's footer holds the slider and the result. For a rule with a knob (how reliability
 * compounds, how a budget fills), where moving the knob is the explanation.
 */
export function Explorable({ param, render, renderNarrow, readout, controls = false, ...figure }: ExplorableProps) {
  const [value, setValue] = useState(param.initial);
  const inputId = `uipack-explore-${useId().replace(/:/g, "")}`;
  const fmt = param.format ?? ((v: number) => String(v));
  const result = readout?.(value);
  const span = param.max - param.min;
  const at = span > 0 ? ((value - param.min) / span) * 100 : 0;
  return (
    <Figure
      {...figure}
      controls={controls}
      narrow={renderNarrow ? renderNarrow(value) : undefined}
      footer={
        <div className="uipack-explore">
          <label className="uipack-explore__label" htmlFor={inputId}>
            {param.label}
          </label>
          <div className="uipack-explore__track">
            <span className="uipack-explore__end" aria-hidden="true">
              {fmt(param.min)}
            </span>
            <input
              id={inputId}
              className="uipack-explore__input"
              type="range"
              min={param.min}
              max={param.max}
              step={param.step ?? 1}
              value={value}
              aria-valuetext={result ? `${fmt(value)}: ${result}` : fmt(value)}
              style={{ "--uipack-explore-at": `${at}%` } as React.CSSProperties}
              onChange={(e) => setValue(Number(e.currentTarget.value))}
            />
            <span className="uipack-explore__end" aria-hidden="true">
              {fmt(param.max)}
            </span>
          </div>
          <output className="uipack-explore__out" htmlFor={inputId}>
            <span className="uipack-explore__value">{fmt(value)}</span>
            {result ? <span className="uipack-explore__result">{result}</span> : null}
          </output>
        </div>
      }
    >
      {render(value)}
    </Figure>
  );
}
