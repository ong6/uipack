import { type ConnectorKind } from "./Connector";
import { type Flow } from "./hover";
export interface LifelineProps {
    /** The participant's centre line. */
    x: number;
    y1: number;
    y2: number;
}
/** Time running down from a participant: a faint `3 5` dashed rule. */
export declare function Lifeline({ x, y1, y2 }: LifelineProps): import("react").JSX.Element;
export interface ActivationProps {
    x: number;
    y1: number;
    y2: number;
    accent?: boolean;
    flow?: Flow;
}
/** While a participant does the work: a 12-wide bar on its lifeline. */
export declare function Activation({ x, y1, y2, accent, flow }: ActivationProps): import("react").JSX.Element;
/** A packet riding a message: `true` for the defaults, or its timing. */
export type SequencePacket = boolean | {
    dur?: number;
    delay?: number;
};
export interface MessageProps {
    /** Marker prefix from `<Defs id>`. */
    id: string;
    /** Sender's and receiver's lifeline x. */
    from: number;
    to: number;
    y: number;
    /** Step number, drawn on the sender's lifeline so the numbers read straight down. */
    n?: number | string;
    label: string;
    kind?: Exclude<ConnectorKind, "accent">;
    /** Dashed: an async message or a return. */
    dashed?: boolean;
    /** The figure's one accent path. */
    accent?: boolean;
    labelSize?: number;
    /** Move the label off a lifeline the message crosses. Default the midpoint. */
    labelX?: number;
    /** A packet of the message's kind riding it (claim flows only). */
    packet?: SequencePacket;
    flow?: Flow;
}
/** A numbered arrow between two lifelines, its label centred above. */
export declare function Message({ id, from, to, y, n, label, kind, dashed, accent, labelSize, labelX, packet, flow }: MessageProps): import("react").JSX.Element;
export interface LostProps {
    id: string;
    from: number;
    to: number;
    y: number;
    n?: number | string;
    label: string;
    labelSize?: number;
    labelX?: number;
    flow?: Flow;
}
/** A message that never arrives: a dashed line that stops short of the receiver in a `Cross`. */
export declare function Lost({ id, from, to, y, n, label, labelSize, labelX, flow }: LostProps): import("react").JSX.Element;
export interface SelfLoopProps {
    id: string;
    /** The participant's lifeline. */
    x: number;
    /** Where the loop leaves the lifeline; it returns `h` lower. */
    y: number;
    /** Default 36. */
    h?: number;
    /** Default 44. */
    w?: number;
    side?: "left" | "right";
    n?: number | string;
    kind?: Exclude<ConnectorKind, "accent">;
    packet?: SequencePacket;
    flow?: Flow;
}
/** A participant calling itself (a retry, a poll): a dashed loop off its lifeline. */
export declare function SelfLoop({ id, x, y, h, side, w, n, kind, packet, flow }: SelfLoopProps): import("react").JSX.Element;
export interface NoteProps {
    x: number;
    y: number;
    w: number;
    h: number;
    /** Mono title in the style's label case: "Budget", "Idempotent". */
    title: string;
    lines?: string[];
    accent?: boolean;
}
/** A dashed card pinned beside a lifeline: a constraint, a budget, an invariant. */
export declare function Note({ x, y, w, h, title, lines, accent }: NoteProps): import("react").JSX.Element;
