"use client";

// src/mobile/shell.ts
import { useSyncExternalStore } from "react";
var sheets = [];
var toast = null;
var said = null;
var count = 0;
var listeners = /* @__PURE__ */ new Set();
var tell = () => listeners.forEach((f) => f());
var subscribe = (f) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
var nothing = () => null;
var none = [];
var useSheets = () => useSyncExternalStore(
  subscribe,
  () => sheets,
  () => none
);
var useMessage = () => useSyncExternalStore(subscribe, () => toast, nothing);
var useSaid = () => useSyncExternalStore(subscribe, () => said, nothing);
function openSheet(sheet) {
  sheets = [...sheets, sheet];
  said = null;
  tell();
  return () => {
    sheets = sheets.filter((s) => s !== sheet);
    tell();
  };
}
function closeSheet() {
  const top = sheets.at(-1);
  top?.ask();
  return !!top;
}
function showToast(text, action) {
  toast = { id: ++count, text, action, from: document.activeElement };
  tell();
}
function hideToast() {
  if (!toast) return;
  toast = null;
  tell();
}
function announce(text) {
  said = { id: ++count, text };
  tell();
}
function giveBack(to) {
  const there = to instanceof HTMLElement && to !== document.body && to.isConnected;
  (there ? to : document.querySelector(".uipack-appbar h1"))?.focus({ preventScroll: true });
}
export {
  announce,
  closeSheet,
  giveBack,
  hideToast,
  openSheet,
  showToast,
  useMessage,
  useSaid,
  useSheets
};
