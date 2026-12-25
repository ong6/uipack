"use client";
// src/presentations/SlideStarter.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { renderSlideSvgWithFloor } from "./renderSlideSvg.js";
import { DEFAULT_RENDER_WIDTH } from "../scale.js";
import { SpeakerGuide } from "./SpeakerGuide.js";
import { jsx, jsxs } from "react/jsx-runtime";
var MIN_TEXT_PX = 12;
var SLIDE_UNITS = 1200;
var textFloor = (width) => Math.ceil(MIN_TEXT_PX * SLIDE_UNITS / width);
function SlideStarter({ slide, theme, uiStyle, showSpeech = true, className = "", onCopySpeech }) {
  const preview = useRef(null);
  const [width, setWidth] = useState(null);
  const floor = textFloor(width ?? DEFAULT_RENDER_WIDTH);
  useEffect(() => {
    const el = preview.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const read = () => {
      if (el.clientWidth > 0) setWidth(el.clientWidth);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const svg = useMemo(() => renderSlideSvgWithFloor(slide, { paint: "css" }, floor), [slide, floor]);
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: `uipack-slide-starter ${className}`.trim(),
      "data-theme": theme,
      "data-ui-style": uiStyle,
      "data-layout": slide.layout,
      children: [
        /* @__PURE__ */ jsxs("figure", { className: "uipack-slide-starter__figure", children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              ref: preview,
              className: "uipack-slide-starter__preview",
              "data-measured": width ? "" : void 0,
              dangerouslySetInnerHTML: { __html: svg }
            }
          ),
          /* @__PURE__ */ jsxs("figcaption", { children: [
            /* @__PURE__ */ jsx("strong", { children: slide.title }),
            /* @__PURE__ */ jsx("span", { children: slide.description })
          ] })
        ] }),
        showSpeech && /* @__PURE__ */ jsx(SpeakerGuide, { speech: slide.speech, slideTitle: slide.title, theme, onCopy: onCopySpeech })
      ]
    }
  );
}
export {
  SlideStarter
};
