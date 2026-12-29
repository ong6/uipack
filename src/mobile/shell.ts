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
  /** What had the focus when it came: its action gives it back. */
  from?: Element | null;
}

interface OpenSheet {
  dialog: HTMLDialogElement;
  /** Closes it, or asks first when something was typed. */
  ask: () => void;
}

let sheets: readonly OpenSheet[] = [];
let toast: ToastMessage | null = null;
let said: { id: number; text: string } | null = null;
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
export const useSaid = () => useSyncExternalStore(subscribe, () => said, nothing);

export function openSheet(sheet: OpenSheet) {
  sheets = [...sheets, sheet];
  // The sheet speaks for itself now. What was said before it would be read once more.
  said = null;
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
  toast = { id: ++count, text, action, from: document.activeElement };
  tell();
}
/** Takes the message away, for a new page it does not belong to. */
export function hideToast() {
  if (!toast) return;
  toast = null;
  tell();
}

/**
 * Says it to a screen reader and shows nothing. For a change that everyone else sees where they pressed: a row that is
 * done says so itself, and a message over the list would only be in the way of the next one.
 */
export function announce(text: string) {
  said = { id: ++count, text };
  tell();
}

/** The focus goes back where it was, or to the page's title when that is gone. Never to nowhere. */
export function giveBack(to: Element | null | undefined) {
  const there = to instanceof HTMLElement && to !== document.body && to.isConnected;
  (there ? to : document.querySelector<HTMLElement>(".uipack-appbar h1"))?.focus({ preventScroll: true });
}
