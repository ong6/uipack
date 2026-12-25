import { type KeyboardEvent, type MouseEvent } from "react";
export interface SelectedItem {
    id: string;
    label: string;
    /** Short explanation shown in a note beside the item. No note without it. */
    detail?: string;
    flow?: string;
    /** The selected element; the note is placed against it. */
    anchor?: Element;
}
export declare const SelectionContext: import("react").Context<{
    enabled: boolean;
    selected: SelectedItem | null;
    select: (item: SelectedItem | null) => void;
}>;
export declare function useItemSelection(label: string, detail?: string, flow?: string, enabled?: boolean, 
/** Accessible name; must contain the item's visible text. Defaults to label; null names the item by its content. */
name?: string | null): {
    role?: undefined;
    tabIndex?: undefined;
    "aria-label"?: undefined;
    "aria-pressed"?: undefined;
    "data-selected"?: undefined;
    onClick?: undefined;
    onKeyDown?: undefined;
} | {
    role: string;
    tabIndex: number;
    "aria-label": string | undefined;
    "aria-pressed": boolean;
    "data-selected": string | undefined;
    onClick: (event: MouseEvent) => void;
    onKeyDown: (event: KeyboardEvent) => void;
};
/**
 * A selectable part's keyboard focus ring: a rounded box set 4px outside the part, drawn only while
 * the part has :focus-visible (theme.css). It is a ring apart from the part's own border, so focus
 * never looks like emphasis (an accent border) or selection (an accent border with a glow).
 * In a <g> of its own, so the part's `> rect` rules (selection, hover) never reach it.
 */
export declare function FocusRing({ x, y, w, h, rx }: {
    x: number;
    y: number;
    w: number;
    h: number;
    rx: number;
}): import("react").JSX.Element;
