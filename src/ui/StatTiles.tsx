import type { ReactNode } from "react";
import { TrendSparkline } from "../charts/TrendSparkline";
import { classes } from "./links";

/** Whether a change is good news. It colours the change and its trend; the sign says which way it went. */
export type StatTone = "pos" | "neg" | "neutral";

export interface StatTile {
  label: string;
  value: ReactNode;
  /** The change, with its sign: "+14 on last month". */
  delta?: string;
  /** Default "neutral". A rise can be bad: churn going up is "neg". */
  tone?: StatTone;
  /** Past values, oldest first, drawn as a small line. */
  trend?: number[];
}

export interface StatTilesProps {
  items: readonly StatTile[];
  className?: string;
}

/** Read from the sign: a plus, or a hyphen, minus or dash. */
const direction = (delta: string) => (/^\s*\+/.test(delta) ? "up" : /^\s*[-\u2212\u2013]/.test(delta) ? "down" : undefined);

/** A few headline numbers in one ruled box, as a description list. The trend lines are decoration: the change says it in words. */
export function StatTiles({ items, className }: StatTilesProps) {
  return (
    <dl className={classes("uipack-stats", className)}>
      {items.map(({ label, value, delta, tone = "neutral", trend }) => (
        <div key={label} className="uipack-stats__tile" data-tone={tone}>
          <dt>{label}</dt>
          <dd className="uipack-stats__value">
            <span>{value}</span>
            {trend && trend.length > 1 ? <TrendSparkline values={trend} tone={tone} width={72} height={24} /> : null}
          </dd>
          {delta ? (
            <dd className="uipack-stats__delta" data-direction={direction(delta)}>
              {delta}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
