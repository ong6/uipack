import { type Flow } from "./hover";
export interface ActorProps {
    cx: number;
    cy: number;
    /** Circle radius. Default 28. */
    r?: number;
    /** Who: drawn in mono, in the style's label case. */
    role: string;
    /** A second mono line: "per tenant", "staff". */
    sub?: string;
    /** Label under the circle (default) or to its right. */
    labelSide?: "below" | "right";
    flow?: Flow;
}
/** Who acts: a circle with a person glyph and a mono role label. */
export declare function Actor({ cx, cy, r, role, sub, labelSide, flow }: ActorProps): import("react").JSX.Element;
export interface ScreenProps {
    x: number;
    y: number;
    w: number;
    /** Default 128. */
    h?: number;
    title: string;
    /** Mono lines under the title: what the screen shows. */
    lines?: string[];
    /** The one accent screen of the figure. */
    accent?: boolean;
    flow?: Flow;
}
/** What they see: a mini window with a title bar, a title, mono lines and a progress stub. */
export declare function Screen({ x, y, w, h, title, lines, accent, flow }: ScreenProps): import("react").JSX.Element;
export interface ActionProps {
    x: number;
    y: number;
    w: number;
    /** Default 44. */
    h?: number;
    label: string;
    /** A mono note under the pill: "OAuth", "names what's missing". */
    sub?: string;
    flow?: Flow;
}
/** What they do: a pill with a verb phrase. */
export declare function Action({ x, y, w, h, label, sub, flow }: ActionProps): import("react").JSX.Element;
export interface DecisionProps {
    cx: number;
    cy: number;
    /** Half the diagonal. Default 40. */
    r?: number;
    /** The question, short: "Failed?", "≥ 0.35?". */
    label: string;
    flow?: Flow;
}
/** Where it branches: a diamond with a short mono question. Label the branches with `Label`. */
export declare function Decision({ cx, cy, r, label, flow }: DecisionProps): import("react").JSX.Element;
export interface OutcomeProps {
    x: number;
    y: number;
    w: number;
    /** Default 56. */
    h?: number;
    label: string;
    sub?: string;
    flow?: Flow;
}
/** Where it lands: an accent stadium with a check. One per lane at most; it is the accent's job. */
export declare function Outcome({ x, y, w, h, label, sub, flow }: OutcomeProps): import("react").JSX.Element;
export interface LaneRuleProps {
    x1: number;
    x2: number;
    y: number;
}
/** A faint dotted rule between two lanes (an admin lane above a user lane). */
export declare function LaneRule({ x1, x2, y }: LaneRuleProps): import("react").JSX.Element;
