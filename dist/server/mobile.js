import { MobileApp } from "../mobile/MobileApp.js";
import { ActionDock, AppBar, TabBar } from "../mobile/bars.js";
import { Answer, Facts, LargeTitle, List, PickRow, Row, StepRow, SwitchRow } from "../mobile/rows.js";
import { TaskButton, TaskRow } from "../mobile/TaskRow.js";
import { Choice, PictureChoice } from "../mobile/Choice.js";
import { BottomSheet } from "../mobile/BottomSheet.js";
import { usePages } from "../mobile/pages.js";
var sheets = [], toast = null, said = null, count = 0, listeners = /* @__PURE__ */ new Set(), tell = () => listeners.forEach((f) => f());
function closeSheet() {
  const top = sheets.at(-1);
  return top?.ask(), !!top;
}
function showToast(text, action) {
  toast = { id: ++count, text, action, from: document.activeElement }, tell();
}
function hideToast() {
  toast && (toast = null, tell());
}
function announce(text) {
  said = { id: ++count, text }, tell();
}
export {
  ActionDock,
  Answer,
  AppBar,
  BottomSheet,
  Choice,
  Facts,
  LargeTitle,
  List,
  MobileApp,
  PickRow,
  PictureChoice,
  Row,
  StepRow,
  SwitchRow,
  TabBar,
  TaskButton,
  TaskRow,
  announce,
  closeSheet,
  hideToast,
  showToast,
  usePages
};
