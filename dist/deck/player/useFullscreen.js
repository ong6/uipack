"use client";
// src/deck/player/useFullscreen.ts
import { useEffect, useState } from "react";
import { useHydrated } from "../../env.js";
var fullscreenElement = () => document.fullscreenElement ?? document.webkitFullscreenElement ?? null;
function fullscreenAvailable() {
  const doc = document;
  const prefixed = doc.fullscreenEnabled === void 0 && doc.webkitFullscreenEnabled !== false && typeof doc.documentElement.webkitRequestFullscreen === "function";
  return doc.fullscreenEnabled === true || prefixed;
}
function useFullscreen(rootRef) {
  const hydrated = useHydrated();
  const available = hydrated && fullscreenAvailable();
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const onChange = () => setFullscreen(fullscreenElement() === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, [rootRef]);
  const toggle = () => {
    if (!available) return;
    const doc = document;
    const root = rootRef.current;
    if (fullscreenElement()) {
      if (doc.exitFullscreen) void doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } else if (root?.requestFullscreen) void root.requestFullscreen();
    else root?.webkitRequestFullscreen?.();
    root?.focus();
  };
  return { available, fullscreen, toggle };
}
export {
  useFullscreen
};
