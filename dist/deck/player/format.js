// src/deck/player/format.ts
var railAt = (i, count) => `${count > 1 ? i / (count - 1) * 100 : 0}%`;
var pad = (n) => String(n).padStart(2, "0");
var notesOf = (slide) => !slide?.notes ? void 0 : typeof slide.notes === "string" ? { say: slide.notes, delivery: "", next: void 0 } : slide.notes;
export {
  notesOf,
  pad,
  railAt
};
