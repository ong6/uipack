import { type Flow } from "./hover";
export interface ChipProps {
    x: number;
    y: number;
    w: number;
    h?: number;
    label?: string;
    /** Empty slot. */
    dashed?: boolean;
    /** Filled with a token hue (a busy slot, an overloaded flag). */
    kind?: "request" | "response" | "change" | "accent";
    /** Flow names for hover highlighting. */
    flow?: Flow;
    size?: number;
    /** One short sentence on what the chip stands for. Makes it selectable inside a Figure. */
    hint?: string;
    /** "pill" (default) for a slot or flag; "tag" is a small-radius box for a symbol, a key or a call (`PARSE()`). */
    shape?: "pill" | "tag";
    /** A lighter wash of `kind`: the older or unchanged one beside a full-tint chip. */
    soft?: boolean;
}
/** Pill: a connection slot, a request in a queue, a status flag. */
export declare function Chip({ x, y, w, h, label, dashed, kind, flow, size: size0, hint, shape, soft }: ChipProps): import("react").JSX.Element;
