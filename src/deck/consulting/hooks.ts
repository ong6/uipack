import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useIsoLayoutEffect } from "../../env";
import { useDeckSlide } from "../parts";

/** Chart units to a page px outside a deck: the chart's 20-unit text shows at about 13px there. */
const PAGE_UNITS = 1.5;

/**
 * The layout size of a chart's box in canvas pixels. ResizeObserver reports layout sizes, which
 * ignore the stage's scale transform, so a chart draws at canvas resolution in every view.
 * Outside a deck nothing scales the canvas down, so the drawing itself is that much larger than its
 * box. `fixed` sizes skip measuring (tests, static exports); `style` hands them to consulting.css,
 * which sizes the box by them outside a deck.
 */
export function useChartSize(fixed?: { width?: number; height?: number }, fallback = { width: 640, height: 360 }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({
    width: fixed?.width ?? fallback.width,
    height: fixed?.height ?? fallback.height,
  });
  const fixedW = fixed?.width;
  const fixedH = fixed?.height;
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || (fixedW !== undefined && fixedH !== undefined)) return;
    const measure = () => {
      const units = el.closest(".uipack-deck") ? 1 : PAGE_UNITS;
      const w = (fixedW ?? el.clientWidth) * units;
      const h = (fixedH ?? el.clientHeight) * units;
      if (w > 0 && h > 0)
        setSize((s) => (Math.abs(s.width - w) < 0.5 && Math.abs(s.height - h) < 0.5 ? s : { width: w, height: h }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fixedW, fixedH]);
  const style = {
    "--uipack-cx-width": fixedW === undefined ? undefined : `${fixedW}px`,
    "--uipack-cx-height": fixedH === undefined ? undefined : `${fixedH}px`,
  } as CSSProperties;
  return { ref, style, ...size };
}

/**
 * Whether a chart's marks are at full size. On the live slide they start collapsed and grow in on
 * the frame after arrival; thumbnails, previews and outgoing copies render grown. Reduced motion is
 * handled in CSS (`data-motion="none"` on the deck turns the growth into a cut).
 */
export function useGrown(): boolean {
  const { active, thumbnail } = useDeckSlide();
  const [grown, setGrown] = useState(!active || thumbnail);
  useEffect(() => {
    if (grown) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setGrown(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [grown]);
  return grown;
}
