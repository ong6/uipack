import type { DeckSlide, DeckTheme } from "../types";
/**
 * Every slide as a 16:9 page (1280×720 CSS px, the 13.33×7.5 in PowerPoint page), fully built and
 * still: what the browser prints, and what "Save as PDF" saves. A slide whose camera tour shows
 * detail (a bento) gets a page per detail after it. The canvas scale is fixed in CSS (2/3, or 1/2
 * beside notes) rather than measured, because print layout never runs resize observers.
 */
export declare function Printout({ slides, theme, notes, inPlace, }: {
    slides: DeckSlide[];
    theme: DeckTheme;
    notes?: boolean;
    /**
     * Shown on the page (`view="print"`), not only printed: the pages scroll sideways in a narrow
     * window, so the box is a named, focusable region that scrolls from the keyboard too.
     */
    inPlace?: boolean;
}): import("react").JSX.Element;
/**
 * Mounts the printout outside the host page (the print stylesheet hides everything else), waits for
 * fonts and a paint, prints, and calls `onDone` when the dialog closes.
 */
export declare function PrintJob({ slides, theme, uiStyle, title, notes, onDone, }: {
    slides: DeckSlide[];
    theme: DeckTheme;
    uiStyle?: string;
    title: string;
    notes?: boolean;
    onDone: () => void;
}): import("react").ReactPortal;
