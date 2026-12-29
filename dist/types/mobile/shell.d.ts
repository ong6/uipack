export interface ToastAction {
    /** One word, such as Undo. */
    label: string;
    onClick: () => void;
}
export interface ToastMessage {
    id: number;
    text: string;
    action?: ToastAction;
}
interface OpenSheet {
    dialog: HTMLDialogElement;
    /** Closes it, or asks first when something was typed. */
    ask: () => void;
}
export declare const useSheets: () => readonly OpenSheet[];
export declare const useMessage: () => ToastMessage | null;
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
export {};
