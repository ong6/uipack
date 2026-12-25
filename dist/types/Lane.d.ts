import { type Flow } from "./hover";
export interface LaneProps {
    /** Left edge and width of the column the header sits over. */
    x: number;
    w: number;
    y: number;
    title: string;
    /** Draw a faint vertical rule down to `h`. */
    h?: number;
    size?: number;
    /** Flow names of the column; the header fades with the rest when another flow is hovered. */
    flow?: Flow;
}
/** Mono column header in the style's label case (CLIENTS / PLATFORM / STORAGE). */
export declare function Lane({ x, w, y, title, h, size: size0, flow }: LaneProps): import("react").JSX.Element;
