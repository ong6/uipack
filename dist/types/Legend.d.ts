import { type TokenKind, type TokenShape } from "./tokens";
export interface LegendItem {
    label: string;
    kind?: TokenKind;
    shape?: TokenShape;
}
export interface LegendProps {
    items: LegendItem[];
}
/** Shape-coded key on the canvas's bottom edge. Hovering an item highlights every element of that kind. */
export declare function Legend({ items }: LegendProps): import("react").JSX.Element | null;
