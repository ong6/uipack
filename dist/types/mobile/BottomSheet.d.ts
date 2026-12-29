import { type ReactNode } from "react";
export interface BottomSheetProps {
    title: string;
    /** Render the sheet to open it, and stop rendering it here. */
    onClose: () => void;
    children: ReactNode;
    /**
     * There is something to lose, so closing asks first. "auto" finds out by itself, from the first thing typed or
     * chosen in a field: enough for a plain form.
     */
    unsaved?: boolean | "auto";
    /** The words for that question. */
    askText?: {
        ask: string;
        keep: string;
        discard: string;
    };
    closeLabel?: string;
    className?: string;
}
/**
 * A sheet from the bottom, for a short task that belongs to the page behind it. X, the phone's Back, a tap
 * outside and a pull on its header close it. It is a modal `<dialog>`: focus stays inside and goes back.
 */
export declare function BottomSheet({ title, onClose, children, unsaved, askText, closeLabel, className, }: BottomSheetProps): import("react").JSX.Element;
