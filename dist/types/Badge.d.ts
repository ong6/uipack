export interface BadgeProps {
    cx: number;
    cy: number;
    text: string;
    accent?: boolean;
    r?: number;
    size?: number;
}
/** A circled step number on a node corner or a connector. */
export declare function Badge({ cx, cy, text, accent, r, size: size0 }: BadgeProps): import("react").JSX.Element;
