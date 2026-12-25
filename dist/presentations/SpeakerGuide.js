"use client";
// src/presentations/SpeakerGuide.tsx
import { useId, useState } from "react";
import { WORDS_PER_MINUTE } from "../speech.js";
import { jsx, jsxs } from "react/jsx-runtime";
function estimateSpeechSeconds(say) {
  const words = say.trim().match(/\S+/g)?.length ?? 0;
  if (!words) return 0;
  return Math.max(5, Math.round(words / WORDS_PER_MINUTE * 12) * 5);
}
function formatSpeechGuide(speech) {
  return [
    `Say this
${speech.say}`,
    `Delivery
${speech.delivery}`,
    speech.next ? `Into the next slide
${speech.next}` : void 0
  ].filter(Boolean).join("\n\n");
}
async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const field = document.createElement("textarea");
  field.value = value;
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand?.("copy") ?? false;
  field.remove();
  if (!copied) throw new Error("Copy is unavailable.");
}
function SpeakerGuide({ speech, slideTitle = "Slide", onCopy, className = "", theme }) {
  const headingId = useId();
  const [status, setStatus] = useState("idle");
  const seconds = estimateSpeechSeconds(speech.say);
  const text = formatSpeechGuide(speech);
  const copy = async () => {
    try {
      await copyText(text);
      setStatus("copied");
      onCopy?.(text);
    } catch {
      setStatus("error");
    }
  };
  return /* @__PURE__ */ jsxs("aside", { className: `uipack-speaker-guide ${className}`.trim(), "aria-labelledby": headingId, "data-theme": theme, children: [
    /* @__PURE__ */ jsxs("div", { className: "uipack-speaker-guide__heading", children: [
      /* @__PURE__ */ jsx("h3", { id: headingId, children: "Speaker guide" }),
      /* @__PURE__ */ jsxs("span", { "aria-label": `Estimated speaking time ${seconds} seconds`, children: [
        "~",
        seconds,
        " sec"
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "uipack-speaker-guide__section", children: [
      /* @__PURE__ */ jsx("h4", { children: "Say this" }),
      /* @__PURE__ */ jsx("p", { children: speech.say })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "uipack-speaker-guide__section", children: [
      /* @__PURE__ */ jsx("h4", { children: "Delivery" }),
      /* @__PURE__ */ jsx("p", { children: speech.delivery })
    ] }),
    speech.next && /* @__PURE__ */ jsxs("div", { className: "uipack-speaker-guide__section", children: [
      /* @__PURE__ */ jsx("h4", { children: "Into the next slide" }),
      /* @__PURE__ */ jsx("p", { children: speech.next })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "uipack-speaker-guide__action", children: [
      /* @__PURE__ */ jsx("button", { type: "button", onClick: () => void copy(), children: "Copy talk track" }),
      /* @__PURE__ */ jsx("span", { role: "status", "aria-live": "polite", "aria-atomic": "true", children: status === "copied" ? `${slideTitle} talk track copied.` : status === "error" ? "Could not copy the talk track. Select the text instead." : "" })
    ] })
  ] });
}
export {
  SpeakerGuide,
  estimateSpeechSeconds,
  formatSpeechGuide
};
