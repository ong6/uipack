/** "carry": a picture takes the reader over, and nothing else moves. */
export type PageMove = "in" | "back" | "swap" | "carry";
/**
 * Opens a page, by the address without "#/". With `replace` it takes the place of this one, so Back skips it.
 * A page that is already behind this one is gone back to, so Back never leads down again.
 */
declare function go(address: string, replace?: boolean): void;
/**
 * Back one page, or to `up` when the app was opened right here. The address changes a moment later. `then` waits for
 * it: what a page deletes about itself goes there, or the page is drawn once more without it.
 */
declare function back(up?: string, then?: () => void): void;
/**
 * The page on screen, from the address, so that links (`href="#/plants/basil"`), a restart and Back all work. A page
 * that was scrolled comes back where it was. `tabs` are the addresses of the top-level places, which swap.
 *
 * A picture that is in a row and large on the page behind it grows from one into the other: give both
 * `data-carry="plants/basil"`, the address of that page.
 */
export declare function usePages(options?: {
    tabs?: readonly string[];
}): {
    at: string;
    move: PageMove | undefined;
    titleRef: import("react").RefObject<HTMLHeadingElement | null>;
    go: typeof go;
    back: typeof back;
};
export {};
