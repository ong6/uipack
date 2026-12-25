"use client";
// src/play/PlayButton.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function PlayButton({ playback, label, className }) {
  const word = playback.phase === "playing" ? "Pause" : playback.phase === "paused" ? "Play" : "Replay";
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      className: ["uipack-play-btn", className].filter(Boolean).join(" "),
      "data-off": playback.canPlay ? void 0 : "",
      disabled: !playback.canPlay,
      "aria-label": `${word} ${label}`,
      onClick: playback.toggle,
      children: [
        /* @__PURE__ */ jsx("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: word === "Pause" ? /* @__PURE__ */ jsx("path", { d: "M5.5 3.5v9M10.5 3.5v9" }) : word === "Play" ? /* @__PURE__ */ jsx("path", { "data-solid": "", d: "M4.5 3v10l8-5z" }) : /* @__PURE__ */ jsx("path", { d: "M12.7 6.1A5.2 5.2 0 1 0 13.2 8.6M13 2.8v3.5H9.5" }) }),
        /* @__PURE__ */ jsx("span", { className: "uipack-play-btn__word", "data-hold": "Replay", children: word })
      ]
    }
  );
}
export {
  PlayButton
};
