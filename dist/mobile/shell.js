"use client";

// src/mobile/shell.ts
import { useSyncExternalStore } from "react";
var sheets = [];
var toast = null;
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
function openSheet(sheet) {
  sheets = [...sheets, sheet];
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
  toast = { id: ++count, text, action };
  tell();
}
function hideToast() {
  if (!toast) return;
  toast = null;
  tell();
}
export {
  closeSheet,
  hideToast,
  openSheet,
  showToast,
  useMessage,
  useSheets
};
