export interface CommandMenuItem {
    label: string;
    /** Where it goes, when it is a page. */
    href?: string;
    /** One line under the label. It is searched too. */
    hint?: string;
    /** The heading it is listed under. */
    group?: string;
    /** More words that find it. */
    keywords?: string[];
    /** Opens in a new tab. */
    external?: boolean;
}
export interface CommandMenuProps {
    items: readonly CommandMenuItem[];
    placeholder?: string;
    /** The key that opens it with ⌘ or Ctrl. Default "k"; `false` for none. */
    hotkey?: string | false;
    /** What choosing an item does, after the menu has closed. Without it, the item's `href` opens. */
    onSelect?: (item: CommandMenuItem) => void;
    /** The button's word, and the menu's name. Default "Search". */
    label?: string;
    className?: string;
}
/**
 * A search button and the menu it opens, with ⌘K or Ctrl K. The menu is cmdk inside the browser's own
 * `<dialog>`: focus stays in it, Escape closes it and focus goes back to the button. Install `cmdk` to
 * use it; it is loaded when the menu is first needed.
 */
export declare function CommandMenu({ items, placeholder, hotkey, onSelect, label, className, }: CommandMenuProps): import("react").JSX.Element;
