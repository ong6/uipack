export interface ToastAction {
    /** One word, such as Undo. */
    label: string;
    onClick: () => void;
}
export interface ToastMessage {
    id: number;
    text: string;
    action?: ToastAction;
    /** What had the focus when it came: its action gives it back. */
    from?: Element | null;
}
interface OpenSheet {
    dialog: HTMLDialogElement;
    /** Closes it, or asks first when something was typed. */
    ask: () => void;
}
export declare const useSheets: () => readonly OpenSheet[];
export declare const useMessage: () => ToastMessage | null;
export declare const useSaid: () => {
    id: number;
    text: string;
} | null;
export declare function openSheet(sheet: OpenSheet): () => void;
/**
 * Closes the sheet on top, as its X does, and says whether there was one. Call it first when the phone's
 * Back button is pressed: Back closes a sheet before it leaves a page.
 */
export declare function closeSheet(): boolean;
/** Shows a short message at the bottom, over the action bar or inside the open sheet. The next one replaces it. */
export declare function showToast(text: string, action?: ToastAction): void;
/** Takes the message away, for a new page it does not belong to. */
export declare function hideToast(): void;
/**
 * Says it to a screen reader and shows nothing. For a change that everyone else sees where they pressed: a row that is
 * done says so itself, and a message over the list would only be in the way of the next one.
 */
export declare function announce(text: string): void;
/** The focus goes back where it was, or to the page's title when that is gone. Never to nowhere. */
export declare function giveBack(to: Element | null | undefined): void;
export {};
