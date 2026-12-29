import { type ReactNode } from "react";
/** The colours at the two ends of the screen, as `#rrggbb`: what a native shell can read. */
export interface SystemGround {
    top: string;
    bottom: string;
}
export interface MobileAppProps {
    children: ReactNode;
    /**
     * Called when the colour at the top or the bottom of the screen changes: another page, an action bar, an
     * open sheet, night. A native shell paints it behind the phone's bars where the page cannot reach them
     * (Android WebView before 140). `<meta name="theme-color">` is kept in step without it.
     */
    onGround?: (ground: SystemGround) => void;
    /**
     * "edges", the default: rows from edge to edge with hairlines, for one long list. "panels": rows in inset panels on a
     * tinted page, clear bars and round controls, for pages with several groups.
     */
    look?: "edges" | "panels";
    className?: string;
}
/**
 * The root of a phone app: 48px controls, the safe areas, the reader's text size and the message region.
 * Everything else in `uipack/mobile` goes inside it. It draws no frame of its own.
 */
export declare function MobileApp({ children, onGround, look, className }: MobileAppProps): import("react").JSX.Element;
