"use client";
// src/objects/ObjectScene.tsx
import { useEffect, useReducer, useRef, useState } from "react";
import { CanvasView } from "../CanvasView.js";
import { useLatest, usePrefersReducedMotion } from "../env.js";
import { mountObjectScene } from "./mount.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var styles = {
  scene: "uipack-object",
  canvas: "uipack-object__canvas",
  fallback: "uipack-object__fallback",
  fallbackSvg: "uipack-object__illustration",
  pause: "uipack-object__motion"
};
var Fallback = ({ kind, drawing, label }) => {
  const scenes = {
    ai: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("rect", { x: "83", y: "36", width: "194", height: "126", rx: "8" }),
      /* @__PURE__ */ jsx("path", { d: "M83 162l-25 25h244l-25-25" }),
      /* @__PURE__ */ jsx("path", { className: "soft", d: "M104 62h88m-88 22h143m-126 22h92m-109 22h120" }),
      /* @__PURE__ */ jsx("rect", { x: "20", y: "56", width: "42", height: "48", rx: "5" }),
      /* @__PURE__ */ jsx("path", { d: "M32 72l-6 8 6 8m16-16l6 8-6 8M62 102l32 43" }),
      /* @__PURE__ */ jsx("rect", { x: "298", y: "56", width: "42", height: "48", rx: "5" }),
      /* @__PURE__ */ jsx("path", { className: "accent", d: "M306 80l8 8 16-19" }),
      /* @__PURE__ */ jsx("path", { d: "M298 104l-32 40" })
    ] }),
    contact: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("rect", { x: "28", y: "28", width: "76", height: "42", rx: "6" }),
      /* @__PURE__ */ jsx("rect", { x: "28", y: "86", width: "76", height: "42", rx: "6" }),
      /* @__PURE__ */ jsx("rect", { x: "28", y: "144", width: "76", height: "42", rx: "6" }),
      /* @__PURE__ */ jsx("path", { className: "soft", d: "M104 49c62 0 76 50 126 58M104 107h126M104 165c62 0 76-50 126-58" }),
      /* @__PURE__ */ jsx("circle", { className: "accent", cx: "142", cy: "58", r: "6", fill: "currentColor" }),
      /* @__PURE__ */ jsx("path", { d: "M48 42l18 13 18-13M48 42v17h36V42M49 101h34v17H61l-8 7 2-7h-6z" }),
      /* @__PURE__ */ jsx("circle", { cx: "66", cy: "165", r: "12" }),
      /* @__PURE__ */ jsx("path", { d: "M54 165h24m-12-12v24" }),
      /* @__PURE__ */ jsx("rect", { x: "230", y: "52", width: "102", height: "110", rx: "8" }),
      /* @__PURE__ */ jsx("path", { d: "M246 116h70v29h-70zM254 108h54m-54-12h54m-54-12h54" }),
      /* @__PURE__ */ jsx("text", { x: "281", y: "72", children: "INBOX" })
    ] }),
    tennis: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("path", { className: "soft", d: "M45 187l55-162h160l55 162zM69 113h222M86 64h187M180 64v94M62 158h238" }),
      /* @__PURE__ */ jsx("path", { d: "M70 106h220m-220 0v23m220-23v23" }),
      /* @__PURE__ */ jsx("circle", { cx: "151", cy: "125", r: "8" }),
      /* @__PURE__ */ jsx("path", { d: "M140 137h22l5 25h-30zM142 163l-8 19m23-19l10 19M160 141l17 9 12-9" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "199", cy: "133", rx: "10", ry: "14", transform: "rotate(40 199 133)" }),
      /* @__PURE__ */ jsx("circle", { cx: "213", cy: "42", r: "7" }),
      /* @__PURE__ */ jsx("path", { d: "M202 53h21l4 23h-29zM202 77l-9 17m27-17l8 17M202 57l-18 9-10-8" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "165", cy: "50", rx: "8", ry: "12", transform: "rotate(-40 165 50)" }),
      /* @__PURE__ */ jsx("circle", { className: "accent", cx: "190", cy: "90", r: "5", fill: "currentColor" })
    ] }),
    trading: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("rect", { x: "26", y: "24", width: "308", height: "152", rx: "8" }),
      /* @__PURE__ */ jsx("path", { d: "M161 176v18h38v-18m-60 22h82" }),
      /* @__PURE__ */ jsx("path", { className: "soft", d: "M43 70h268M43 100h268M43 130h268M43 151h268" }),
      /* @__PURE__ */ jsx(
        "path",
        {
          className: "accent",
          d: "M62 98V131M55 108h14v16h-14zM109 89V130M102 102h14v20h-14zM170 86V108M163 95h14v22h-14zM218 80V102M211 86h14v11h-14zM55 163v-8h14v8m33 0v-11h14v11m54 0v-14h14v14m41 0v-18h14v18"
        }
      ),
      /* @__PURE__ */ jsx("path", { d: "M85 109V140M78 116h14v16h-14zM135 93V125M128 102h14v15h-14zM193 70V100M186 79h14v13h-14zM243 44V78M236 54h14v16h-14zM78 163v-6h14v6m36 0v-9h14v9m51 0v-11h14v11m43 0v-8h14v8" })
    ] }),
    server: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("path", { d: "M78 38h204v142H78zM96 58h168v26H96zM96 96h168v26H96zM96 134h168v26H96z" }),
      /* @__PURE__ */ jsx("path", { className: "soft", d: "M114 66h112m-112 38h112m-112 38h112" }),
      /* @__PURE__ */ jsx("circle", { className: "accent", cx: "246", cy: "71", r: "5", fill: "currentColor" }),
      /* @__PURE__ */ jsx("circle", { className: "accent", cx: "246", cy: "109", r: "5", fill: "currentColor" }),
      /* @__PURE__ */ jsx("path", { d: "M58 28l20 10m204 0l20-10M58 190l20-10m204 0l20 10" })
    ] }),
    travel: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("path", { d: "M34 46l96-24 100 28 96-24v142l-96 24-100-28-96 24zM130 22v142m100-114v142" }),
      /* @__PURE__ */ jsx("path", { className: "soft", d: "M62 78l52 28m36 16l56-34m44 20l48 30" }),
      /* @__PURE__ */ jsx("path", { className: "accent", d: "M62 78c36 30 68 18 88 44s70 18 100-14 48 30 48 30" }),
      /* @__PURE__ */ jsx("circle", { className: "accent", cx: "62", cy: "78", r: "7", fill: "currentColor" }),
      /* @__PURE__ */ jsx("circle", { className: "accent", cx: "298", cy: "138", r: "7", fill: "currentColor" })
    ] }),
    reading: /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("path", { d: "M34 52c54-20 102-16 146 8v132c-44-24-92-28-146-8zM326 52c-54-20-102-16-146 8v132c44-24 92-28 146-8z" }),
      /* @__PURE__ */ jsx("path", { className: "soft", d: "M58 84h88m-88 24h96m-96 24h78m166-48h-88m88 24h-96m96 24h-78" }),
      /* @__PURE__ */ jsx("path", { className: "accent", d: "M180 60v132" })
    ] })
  };
  const captions = {
    trading: "DEMO / USD \xB7 SIMULATED"
  };
  return /* @__PURE__ */ jsxs("div", { className: styles.fallback, role: "img", "aria-label": `${label} illustration`, children: [
    /* @__PURE__ */ jsx(
      "svg",
      {
        className: styles.fallbackSvg,
        viewBox: "0 0 360 214",
        "aria-hidden": "true",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        children: drawing ?? (kind && scenes[kind])
      }
    ),
    !drawing && kind && captions[kind] && /* @__PURE__ */ jsx("span", { className: "uipack-object__fallback-caption", "aria-hidden": "true", children: captions[kind] })
  ] });
};
var ControlIcon = ({ name }) => /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": "true", focusable: "false", children: [
  name === "pause" && /* @__PURE__ */ jsx("path", { d: "M5.5 3.5v9M10.5 3.5v9" }),
  name === "play" && /* @__PURE__ */ jsx("path", { d: "M5 3.2v9.6L12.5 8z", fill: "currentColor" }),
  name === "replay" && /* @__PURE__ */ jsx("path", { d: "M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.8v2.4h2.4" }),
  name === "expand" && /* @__PURE__ */ jsx("path", { d: "M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" })
] });
function ObjectStage({
  kind: builtIn,
  subject,
  label,
  active = true,
  preload = false,
  theme,
  zoom = 1,
  controls = "full",
  surface = "styled",
  placeholder = "drawing"
}) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState(false);
  const reduced = usePrefersReducedMotion();
  const [, recheckReduced] = useReducer((n) => n + 1, 0);
  const flagsRef = useRef({ active, paused: false, completed: false, reduced: false, zoom });
  const sceneRef = useRef(null);
  const mounted = active || preload;
  const kind = subject ? void 0 : builtIn;
  const subjectId = subject?.id;
  const latestSubject = useLatest(subject);
  useEffect(() => {
    flagsRef.current.zoom = zoom;
    sceneRef.current?.resize();
  }, [zoom]);
  useEffect(() => {
    const flags = flagsRef.current;
    flags.reduced = reduced;
    if (reduced) {
      sceneRef.current?.settle();
      sceneRef.current?.stop();
    } else if (flags.active && !flags.paused && !flags.completed) sceneRef.current?.resume();
  }, [reduced]);
  useEffect(() => {
    const flags = flagsRef.current;
    flags.active = active;
    if (active && !flags.paused && !flags.reduced) sceneRef.current?.resume();
  }, [active]);
  useEffect(() => {
    sceneRef.current?.recolor();
  }, [theme, surface]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!mounted || !canvas) {
      setReady(false);
      return void 0;
    }
    setReady(false);
    flagsRef.current.paused = false;
    flagsRef.current.completed = false;
    setPaused(false);
    setCompleted(false);
    const scene = mountObjectScene(canvas, {
      kind,
      subject: latestSubject.current,
      flags: flagsRef.current,
      host: () => hostRef.current,
      onReady: setReady,
      onCompleted: () => setCompleted(true),
      onReplayed: () => {
        setCompleted(false);
        setPaused(false);
      },
      onReducedMotion: recheckReduced
    });
    sceneRef.current = scene;
    return () => {
      sceneRef.current = null;
      scene.dispose();
    };
  }, [mounted, kind, subjectId, latestSubject]);
  const togglePaused = () => {
    const flags = flagsRef.current;
    const next = !flags.paused;
    flags.paused = next;
    setPaused(next);
    if (next) sceneRef.current?.stop();
    else sceneRef.current?.resume();
  };
  const replay = () => sceneRef.current?.replay();
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: hostRef,
      "data-theme": theme,
      "data-surface": surface,
      "data-placeholder": placeholder,
      className: styles.scene,
      "data-active": active ? "true" : "false",
      "data-kind": subjectId ?? kind,
      "data-art-direction": "ink",
      "data-controls": controls,
      children: [
        /* @__PURE__ */ jsx(Fallback, { kind, drawing: subject?.drawing, label }),
        mounted && /* @__PURE__ */ jsx("canvas", { ref: canvasRef, className: styles.canvas, "data-ready": ready ? "true" : "false", "aria-hidden": "true" }),
        ready && active && !reduced && /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            className: styles.pause,
            onClick: completed ? replay : togglePaused,
            "aria-pressed": completed ? void 0 : paused,
            title: completed ? "Replay" : paused ? "Resume" : "Pause",
            children: [
              /* @__PURE__ */ jsx(ControlIcon, { name: completed ? "replay" : paused ? "play" : "pause" }),
              /* @__PURE__ */ jsx("span", { className: "uipack-object__sr", children: completed ? "Replay motion" : paused ? "Resume motion" : "Pause motion" })
            ]
          }
        )
      ]
    }
  );
}
function ObjectScene(props) {
  const [open, setOpen] = useState(false), [zoom, setZoom] = useState(1);
  const opener = useRef(null);
  const controls = props.controls ?? "full";
  return /* @__PURE__ */ jsxs("div", { className: "uipack-object-frame", "data-theme": props.theme, "data-controls": controls, children: [
    controls === "full" && /* @__PURE__ */ jsxs("button", { ref: opener, type: "button", className: "uipack-object-open", onClick: () => setOpen(true), title: "Open canvas", children: [
      /* @__PURE__ */ jsx(ControlIcon, { name: "expand" }),
      /* @__PURE__ */ jsx("span", { className: "uipack-object__sr", children: "Open canvas" })
    ] }),
    /* @__PURE__ */ jsx(
      CanvasView,
      {
        open,
        onClose: () => setOpen(false),
        title: props.label,
        theme: props.theme,
        restoreFocus: () => opener.current?.focus(),
        zoom: { value: zoom, min: 0.75, max: 2, onChange: setZoom },
        children: /* @__PURE__ */ jsx(ObjectStage, { ...props, zoom }, props.subject ? `subject:${props.subject.id}` : props.kind)
      }
    )
  ] });
}
export {
  ObjectScene
};
