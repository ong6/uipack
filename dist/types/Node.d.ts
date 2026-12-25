import type { ReactNode } from "react";
import { type Flow } from "./hover";
import { type IconName } from "./icons";
export interface NodeProps {
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    /** Mono second line: a role, a count, a path. */
    sub?: string;
    /** An icon name from uipack/icons or any SVG fragment drawn in a 16×16 box. */
    icon?: IconName | ReactNode;
    /** Centre the text instead of left-aligning it after the icon. */
    align?: "left" | "center";
    /** Accent border and title. */
    accent?: boolean;
    dashed?: boolean;
    /** Flow names this node takes part in; hovering it highlights the flow. */
    flow?: Flow;
    /** One short sentence on what the box does. Inside a Figure, selecting the node shows it in a note beside the box; elsewhere it is a native tooltip. */
    hint?: string;
    /** Makes the node a link with a focus ring. */
    href?: string;
    size?: number;
    subSize?: number;
    id?: string;
    /** Drawn inside the box, above its fill and under the icon and text (a drill-down preview). */
    inlay?: ReactNode;
    /**
     * A 16-unit header strip that says what kind of thing the box is: `window` (a UI, app or page),
     * `terminal` (a CLI, job or worker), `file` (a document, config or spec), `store` (data at rest).
     * Optional: use it only where the type adds meaning, one kind per type across a figure. The label
     * and icon centre in the body below it.
     */
    strip?: NodeStrip;
}
export type NodeStrip = "window" | "terminal" | "file" | "store";
/** The strip's height in user units. */
export declare const NODE_STRIP = 16;
/** A node's accessible name: its visible label, then its subtitle. Shared by Node and DrillNode. */
export declare const nodeName: (label: string, sub?: string) => string;
export declare function Node({ x, y, w, h, label, sub, icon, align, accent, dashed, flow, hint, href, size: size0, subSize: subSize0, id, inlay, strip, }: NodeProps): import("react").JSX.Element;
