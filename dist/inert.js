// src/inert.ts
import { version } from "react";
var ON = Number(version.split(".")[0]) >= 19 ? true : "";
var inertProps = (on) => on ? { inert: ON } : {};
export {
  inertProps
};
