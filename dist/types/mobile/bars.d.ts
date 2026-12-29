import { type ReactNode, type Ref } from "react";
export interface AppBarAction {
    /** What it does, for a screen reader. */
    label: string;
    icon: ReactNode;
    onClick: () => void;
}
export interface AppBarProps {
    /** The page's `h1`. A long one takes a second line, then ends in an ellipsis. */
    title: ReactNode;
    /** With a `LargeTitle` on the page: what the bar says until that has scrolled away. A date, or nothing. */
    rest?: ReactNode;
    /** Shows the back arrow. Leave it out on a top-level page. */
    onBack?: () => void;
    backLabel?: string;
    /** Two at most. More go in a sheet behind one. */
    actions?: readonly AppBarAction[];
    /** The heading, to focus when the page changes. */
    titleRef?: Ref<HTMLHeadingElement>;
    className?: string;
}
/** The bar at the top of a page: back, the title, and what is rarely needed. */
export declare function AppBar({ title, rest, onBack, backLabel, actions, titleRef, className }: AppBarProps): import("react").JSX.Element;
export interface ActionDockProps {
    /** One main button, and at most one other. A line of text may go above them. */
    children: ReactNode;
    /** Two buttons side by side. They stack by themselves when their words need the room. */
    row?: boolean;
    className?: string;
}
/** The page's action, under the thumb. It stays in view and rests at the foot of a short page. */
export declare function ActionDock({ children, row, className }: ActionDockProps): import("react").JSX.Element;
export interface TabBarItem {
    id: string;
    label: string;
    icon: ReactNode;
    /** The same icon filled, for the place on screen. */
    iconOn?: ReactNode;
    href: string;
}
export interface TabBarProps {
    /** Three to five top-level places. An action is not a place. */
    items: readonly TabBarItem[];
    /** The id of the place on screen. */
    current: string;
    label?: string;
    className?: string;
}
/** The app's top-level places. Show it on those pages only; a page deeper down has Back instead. */
export declare function TabBar({ items, current, label, className }: TabBarProps): import("react").JSX.Element;
