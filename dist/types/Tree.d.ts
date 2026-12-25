import type { ReactNode } from "react";
import { type Flow } from "./hover";
export interface TreeRailProps {
    /** The trunk's x. */
    x: number;
    /** Where the trunk starts (under the parent's mark). */
    y: number;
    /** One y per child row; the trunk runs to the last. */
    rows: number[];
    /** Where each branch ends: one x for every row, or one per row. */
    to: number | number[];
}
/** A trunk with a square elbow to every child row and a junction dot at each join, as on a Bus. */
export declare function TreeRail({ x, y, rows, to }: TreeRailProps): import("react").JSX.Element | null;
export interface TreeMarkProps {
    /** Left edge of the mark. */
    x: number;
    /** Vertical centre of the row. */
    y: number;
    /** Width; the height follows. Default 22 for a folder, 16 for a file. */
    size?: number;
    /** Fill with the accent wash instead of the surface. */
    tint?: boolean;
}
/** A folder outline with a tab. */
export declare function FolderMark({ x, y, size, tint }: TreeMarkProps): import("react").JSX.Element;
/** A page with a folded corner. */
export declare function FileMark({ x, y, size, tint }: TreeMarkProps): import("react").JSX.Element;
export interface SheetProps {
    x: number;
    y: number;
    w: number;
    h: number;
    /** The file's name: a path, an ID, a hash. Drawn as the sheet's tracked mono eyebrow. */
    name?: string;
    /** Sans title under the name. */
    title?: string;
    /** Muted note after the title. */
    note?: string;
    /** Where the title row starts, from the sheet's left edge. Default 20. */
    titleX?: number;
    /** Header height (eyebrow and title row); the rule under it is drawn when the sheet has children. Default 76 with a name, 52 without. */
    head?: number;
    /** Accent outline and eyebrow: the sheet the figure is about. */
    accent?: boolean;
    /** Drawn inside, under the header (rows, chips). */
    children?: ReactNode;
    size?: number;
    /** Flow names this file takes part in; hovering it highlights the flow, as a Node does. */
    flow?: Flow;
    /** One short sentence on what the file holds. Makes the sheet selectable inside a Figure. */
    hint?: string;
}
/**
 * A file as a card in the Technical box language: a Node's corners,
 * the file's name as a tracked mono eyebrow (as a dashed Group or a Figure
 * labels itself), a title and note under it, and its contents below a rule.
 */
export declare function Sheet({ x, y, w, h, name, title, note, titleX, head: head0, accent, children, size: size0, flow, hint, }: SheetProps): import("react").JSX.Element;
