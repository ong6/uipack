import type { ReactNode } from "react";
import { type Flow } from "./hover";
export interface GroupProps {
    x: number;
    y: number;
    w: number;
    h: number;
    title?: string;
    /** "solid" draws a boxed region with a centred title (a service); "dashed" an environment or boundary. */
    variant?: "solid" | "dashed";
    accent?: boolean;
    /** Flow names for hover highlighting. */
    flow?: Flow;
    titleSize?: number;
    /** One short sentence on what the region is. Makes the group selectable inside a Figure. */
    hint?: string;
    children?: ReactNode;
}
export declare function Group({ x, y, w, h, title, variant, accent, flow, titleSize, hint, children }: GroupProps): import("react").JSX.Element;
