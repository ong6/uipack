"use client";
// What the parts of one phone app share: its open sheets, the message on screen, and the ground behind
// the phone's own bars. One store for the page, since a page holds one app.
import { useSyncExternalStore } from "react";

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

let sheets: readonly OpenSheet[] = [];
let toast: ToastMessage | null = null;
let count = 0;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
const nothing = () => null;
const none: readonly OpenSheet[] = [];

export const useSheets = () =>
  useSyncExternalStore(
    subscribe,
    () => sheets,
    () => none,
  );
export const useMessage = () => useSyncExternalStore(subscribe, () => toast, nothing);

export function openSheet(sheet: OpenSheet) {
  sheets = [...sheets, sheet];
  tell();
  return () => {
    sheets = sheets.filter((s) => s !== sheet);
    tell();
  };
}

/**
 * Closes the sheet on top, as its X does, and says whether there was one. Call it first when the phone's
 * Back button is pressed: Back closes a sheet before it leaves a page.
 */
export function closeSheet(): boolean {
  const top = sheets.at(-1);
  top?.ask();
  return !!top;
}

/** Shows a short message at the bottom, over the action bar or inside the open sheet. The next one replaces it. */
export function showToast(text: string, action?: ToastAction) {
  toast = { id: ++count, text, action };
  tell();
}
/** Takes the message away, for a new page it does not belong to. */
export function hideToast() {
  if (!toast) return;
  toast = null;
  tell();
}
