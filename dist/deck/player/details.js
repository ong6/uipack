"use client";
// src/deck/player/details.ts
import { useState } from "react";
import { useIsoLayoutEffect } from "../../env.js";
function detailStopsOf(root) {
  if (!root) return [];
  return Array.from(root.querySelectorAll("[data-detail-stops]")).flatMap((part) => {
    const tour = (part.dataset.tour ?? "").split(" ");
    return (part.dataset.detailStops ?? "").split(" ").map(Number).filter((step) => step > 0).map((step) => {
      const id = tour[step - 1] ?? String(step);
      const detail = part.querySelector(`[data-bento-cell="${CSS.escape(id)}"] .uipack-deck-bento__detail`);
      return { step, id, label: detail?.firstElementChild?.textContent?.trim() || id };
    });
  });
}
function useDetailStops(ref, key) {
  const [stops, setStops] = useState([]);
  useIsoLayoutEffect(() => {
    const next = detailStopsOf(ref.current);
    setStops((prev) => JSON.stringify(prev) === JSON.stringify(next) ? prev : next);
  }, [ref, key]);
  return stops;
}
export {
  detailStopsOf,
  useDetailStops
};
