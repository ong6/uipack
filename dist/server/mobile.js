import { MobileApp } from "../mobile/MobileApp.js";
import { ActionDock, AppBar, TabBar } from "../mobile/bars.js";
import { Answer, List, PickRow, Row, StepRow, SwitchRow } from "../mobile/rows.js";
import { Choice } from "../mobile/Choice.js";
import { BottomSheet } from "../mobile/BottomSheet.js";
import { usePages } from "../mobile/pages.js";
var sheets = [], toast = null, count = 0, listeners = /* @__PURE__ */ new Set(), tell = () => listeners.forEach((f) => f());
function closeSheet() {
  const top = sheets.at(-1);
  return top?.ask(), !!top;
}
function showToast(text, action) {
  toast = { id: ++count, text, action }, tell();
}
function hideToast() {
  toast && (toast = null, tell());
}
export {
  ActionDock,
  Answer,
  AppBar,
  BottomSheet,
  Choice,
  List,
  MobileApp,
  PickRow,
  Row,
  StepRow,
  SwitchRow,
  TabBar,
  closeSheet,
  hideToast,
  showToast,
  usePages
};
