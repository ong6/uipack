import { CanvasView } from "./CanvasView";
import { useFigureEntrance } from "./entrance";
import { useIsoLayoutEffect, usePrefersReducedMotion } from "./env";
import { SelectionContext, type SelectedItem } from "./selection";
import { useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode, createElement } from "react";
import {
  FigureChromeContext,
  FigureLayoutWidthContext,
  FigureMotionContext,
  type FigureChrome,
  type FigureMotion,
} from "./context";
import { Legend, type LegendItem } from "./Legend";
import { FigureHoverContext, type FigureHover } from "./hover";
import { FigureScaleContext, DEFAULT_RENDER_WIDTH, NARROW_SWITCH_MAX, fontFloor, useCanvasWidth } from "./scale";
import { useRovingFocus } from "./roving";
import type { UiStyleId } from "./style";

export interface FigureProps {
  /** Allow opening a zoomable canvas. Default: true, except under quiet chrome. */
  expandable?: boolean;
  /**
   * Tool chrome. "full": Open canvas and the legend as given. "quiet": no Open canvas, and no
   * legend with fewer than two entries (a one-entry key explains nothing). Omitted, the nearest
   * provider decides: a `uipack/web` page (WebSurface, WebPage) is quiet, anything else full.
   */
  chrome?: FigureChrome;
  /** "Figure 01" or "Fig. 3". Rendered mono, uppercase, before the eyebrow title. */
  number?: string;
  /** Short mono topic after the number: "What is Habitat?". */
  eyebrow?: string;
  title?: string;
  /** Heading element for the title, so the figure fits the page outline. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5;
  caption?: string;
  legend?: LegendItem[];
  /** Show Pause and Replay. Hidden automatically under reduced motion. */
  controls?: boolean;
  /** SVG viewBox for the wide drawing. */
  viewBox: string;
  /** Wide drawing. */
  children: ReactNode;
  /**
   * Optional narrow drawing. It shows whenever the figure is too narrow to draw the wide one at
   * its own size (`narrowBelow`), measured on the figure itself, so a figure in a sidebar or a
   * tablet column switches as a phone does. Before it is measured (server HTML, no script) it
   * shows below a 720px window.
   */
  narrow?: ReactNode;
  narrowViewBox?: string;
  /**
   * Canvas width in CSS px below which the narrow drawing replaces the wide one. Default: the
   * wide viewBox width, capped at 1120 (the figure grid's width): drawn smaller than its own size,
   * the 11px text floor would enlarge a wide drawing's sub-labels past their boxes.
   */
  narrowBelow?: number;
  /** HTML under the canvas, inside the frame: an Explorable's slider, a figure's own control row. */
  footer?: ReactNode;
  /** Accessible description of what the figure shows. */
  alt: string;
  className?: string;
  theme?: "light" | "dark";
  /**
   * The style it is painted in (sets data-ui-style): a registered style id, "technical"
   * (the default) or "motion". Only tokens change; the drawing, its words and its layout stay put. Omitted, the
   * figure follows the nearest ancestor with data-ui-style.
   */
  uiStyle?: UiStyleId;
  /** Canvas background: the dotted grid (default), plain, or ruled lines. */
  background?: "dots" | "plain" | "ruled";
  /**
   * Smallest rendered text size in CSS px. Every text part (Node, Lane, Label,
   * Chip, Badge, Group) clamps its font to this once the drawing's scale is
   * known. Default 11. 0 turns the floor off.
   */
  minFont?: number;
  /**
   * Width in CSS px the figure renders at, when known (static export, tests).
   * Otherwise it is measured after mount; before that, 1088 is assumed.
   */
  measuredWidth?: number;
  /**
   * Hold the finished resting frame: no scroll-in entrance, no moving packets, no Pause or
   * Replay. Reduced motion does the same. The default already paints the finished drawing
   * first and layers motion on top; use this for thumbnails, print or a capture.
   */
  static?: boolean;
  id?: string;
}

const vbWidth = (viewBox: string) => Number(viewBox.split(/\s+/)[2]) || 0;

// The selection note is measured before paint in the browser (useIsoLayoutEffect).

const NOTE_GAP = 8;

/**
 * Place the selection note against its item, inside the canvas's scrolled
 * content: centred above the item (below when the canvas has no room above),
 * clamped to the visible part of the canvas.
 */
export function placeNote(canvas: HTMLElement, note: HTMLElement, anchor: Element) {
  const box = anchor.querySelector(":scope > rect") ?? anchor;
  const c = canvas.getBoundingClientRect();
  const a = box.getBoundingClientRect();
  const w = note.offsetWidth;
  const h = note.offsetHeight;
  const x = a.left - c.left - canvas.clientLeft + canvas.scrollLeft;
  const y = a.top - c.top - canvas.clientTop + canvas.scrollTop;
  const minLeft = canvas.scrollLeft + NOTE_GAP;
  const maxLeft = canvas.scrollLeft + canvas.clientWidth - w - NOTE_GAP;
  const left = Math.max(minLeft, Math.min(x + a.width / 2 - w / 2, maxLeft));
  const above = y - NOTE_GAP - h;
  const top = above >= canvas.scrollTop + NOTE_GAP ? above : y + a.height + NOTE_GAP;
  return { left, top };
}

/** Rendered width of each drawing, measured by ResizeObserver; 0 while hidden. */
function useRenderedWidth(ref: React.RefObject<SVGSVGElement | null>, fixed?: number, layoutKey?: boolean): number {
  const [w, setW] = useState(fixed ?? DEFAULT_RENDER_WIDTH);
  useEffect(() => {
    if (fixed != null) return;
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const read = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) setW(width);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, fixed, layoutKey]);
  return fixed ?? w;
}

export const PauseGlyph = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <rect x="2" y="1.5" width="3" height="9" rx="0.5" />
    <rect x="7" y="1.5" width="3" height="9" rx="0.5" />
  </svg>
);
export const PlayGlyph = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3 1.5 L10.5 6 L3 10.5 Z" />
  </svg>
);
export const ReplayGlyph = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 1.5a4.5 4.5 0 1 1-4.2 2.9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M1.5 1.5v3h3z" />
  </svg>
);

export function Figure({
  expandable: expandableProp,
  chrome: chromeProp,
  number,
  eyebrow,
  title,
  headingLevel = 3,
  caption,
  legend = [],
  controls = true,
  viewBox,
  children,
  narrow,
  narrowViewBox,
  narrowBelow,
  footer,
  alt,
  className,
  theme,
  uiStyle,
  background = "dots",
  minFont = 11,
  measuredWidth,
  static: still = false,
  id,
}: FigureProps) {
  const pageChrome = useContext(FigureChromeContext);
  const hostWidth = useContext(FigureLayoutWidthContext);
  const chrome = chromeProp ?? pageChrome;
  const expandable = expandableProp ?? chrome === "full";
  const legendItems = chrome === "quiet" && legend.length < 2 ? [] : legend;
  const opener = useRef<HTMLButtonElement>(null);
  const auto = useId();
  const figId = id ?? `uipack-${auto.replace(/:/g, "")}`;
  const prefersReduced = usePrefersReducedMotion();
  const reduced = prefersReduced || still;
  const [playing, setPlaying] = useState(true);
  const [cycle, setCycle] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [selected, select] = useState<SelectedItem | null>(null);
  const [hoverFlow, setHoverFlow] = useState<string | null>(null);
  const [hoverKind, setHoverKind] = useState<string | null>(null);
  const hover = useMemo<FigureHover>(
    () => ({
      flow: selected?.flow ?? hoverFlow,
      kind: hoverKind,
      setFlow: setHoverFlow,
      setKind: setHoverKind,
    }),
    [hoverFlow, hoverKind, selected],
  );
  const canvasRef = useRef<HTMLDivElement>(null);
  useFigureEntrance(canvasRef, reduced || expanded);
  const noteRef = useRef<HTMLDivElement>(null);
  const [notePos, setNotePos] = useState<{ left: number; top: number } | null>(null);
  const wideRef = useRef<SVGSVGElement>(null);
  const narrowRef = useRef<SVGSVGElement>(null);
  const canvasW = useCanvasWidth(canvasRef, expanded);
  const switchAt = narrowBelow ?? Math.min(vbWidth(viewBox), NARROW_SWITCH_MAX);
  // Measured and closed: the figure picks its drawing from its own width. Opened, or before the
  // first measurement, the 720px media query in theme.css decides, as it does in server HTML.
  const layout: "wide" | "narrow" | undefined =
    !narrow || expanded || canvasW === 0 ? undefined : canvasW < switchAt ? "narrow" : "wide";
  const wideW = useRenderedWidth(wideRef, measuredWidth ?? hostWidth, expanded);
  const narrowW = useRenderedWidth(narrowRef, measuredWidth ?? hostWidth, expanded);
  const wideScale = useMemo(
    () => ({ floor: fontFloor(vbWidth(viewBox), wideW, minFont), unitsPerPx: fontFloor(vbWidth(viewBox), wideW, 1) }),
    [viewBox, wideW, minFont],
  );
  const narrowScale = useMemo(
    () => ({
      floor: fontFloor(vbWidth(narrowViewBox ?? viewBox), narrowW, minFont),
      unitsPerPx: fontFloor(vbWidth(narrowViewBox ?? viewBox), narrowW, 1),
    }),
    [narrowViewBox, viewBox, narrowW, minFont],
  );

  const svgs = () => [wideRef.current, narrowRef.current].filter(Boolean) as SVGSVGElement[];

  useEffect(() => {
    for (const s of svgs()) {
      if (typeof s.pauseAnimations !== "function") continue;
      if (playing) s.unpauseAnimations();
      else s.pauseAnimations();
    }
  }, [playing, expanded]);

  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const replay = useCallback(() => {
    for (const s of svgs()) {
      if (typeof s.setCurrentTime === "function") s.setCurrentTime(0);
      if (typeof s.unpauseAnimations === "function") s.unpauseAnimations();
    }
    setPlaying(true);
    setCycle((c) => c + 1);
  }, []);

  const motion = useMemo<FigureMotion>(
    () => ({ playing: playing && !reduced, reduced, cycle, toggle, replay }),
    [playing, reduced, cycle, toggle, replay],
  );

  const note = selected?.detail ? selected : null;
  useIsoLayoutEffect(() => {
    setNotePos(null);
    const canvas = canvasRef.current;
    const el = noteRef.current;
    const anchor = note?.anchor;
    if (!canvas || !el || !anchor) return;
    const place = () => {
      if (anchor.isConnected) setNotePos(placeNote(canvas, el, anchor));
    };
    place();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(place);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [note, zoom, expanded]);

  // Each drawing is one Tab stop; the arrow keys move between its parts.
  useRovingFocus(canvasRef, expanded);

  const showControls = controls && !reduced;
  const hasHead = expandable || number || eyebrow || title || caption || legendItems.length || showControls;

  return (
    <CanvasView
      restoreFocus={() => opener.current?.focus()}
      open={expanded}
      onClose={() => {
        setExpanded(false);
        setZoom(1);
        select(null);
      }}
      title={title ?? eyebrow ?? "Figure canvas"}
      theme={theme}
      uiStyle={uiStyle}
      layout="figure"
      zoom={{ value: zoom, min: 1, max: 3, onChange: setZoom }}
    >
      <SelectionContext.Provider value={{ enabled: true, selected, select }}>
        <FigureMotionContext.Provider value={motion}>
          <FigureHoverContext.Provider value={hover}>
            <figure
              id={figId}
              className={["uipack", narrow ? "uipack--has-narrow" : "", expanded ? "uipack--expanded" : "", className ?? ""]
                .join(" ")
                .trim()}
              data-theme={theme}
              data-ui-style={uiStyle}
              data-layout={layout}
              data-hover-flow={hoverFlow ?? undefined}
              data-hover-kind={hoverKind ?? undefined}
              onKeyDown={(e) => {
                if (e.key === "Escape") select(null);
              }}
              style={
                {
                  // Opened, the canvas content is a flex column: auto centres it.
                  margin: expanded ? "auto 0" : 0,
                  "--figure-width": `${vbWidth(viewBox)}px`,
                  ...(narrow ? { "--figure-narrow-width": `${vbWidth(narrowViewBox ?? viewBox)}px` } : null),
                } as React.CSSProperties
              }
            >
              {hasHead ? (
                <div className="uipack__head">
                  {number || eyebrow ? (
                    <p className="uipack__eyebrow">
                      {number}
                      {number && eyebrow ? " · " : ""}
                      {eyebrow}
                    </p>
                  ) : null}
                  {title ? createElement(`h${headingLevel}`, { className: "uipack__title" }, title) : null}
                  {caption ? <p className="uipack__caption">{caption}</p> : null}
                  {showControls || expandable ? (
                    <div className="uipack__controls">
                      {expandable && !expanded && (
                        <button
                          type="button"
                          className="uipack__ctl"
                          ref={opener}
                          onClick={() => {
                            select(null);
                            setExpanded(true);
                          }}
                        >
                          Open canvas
                        </button>
                      )}
                      {showControls && (
                        <>
                          <button type="button" className="uipack__ctl uipack__ctl--motion" onClick={replay}>
                            <ReplayGlyph /> Replay
                          </button>
                          <button
                            type="button"
                            className="uipack__ctl uipack__ctl--motion"
                            onClick={toggle}
                            aria-pressed={!playing}
                          >
                            {playing ? <PauseGlyph /> : <PlayGlyph />} {playing ? "Pause" : "Play"}
                          </button>
                        </>
                      )}
                    </div>
                  ) : null}
                  <Legend items={legendItems} />
                </div>
              ) : null}
              <p className="uipack__sr" role="status">
                {note ? `${note.label}: ${note.detail}` : ""}
              </p>
              <div ref={canvasRef} className={`uipack__canvas uipack__canvas--${background}`} onClick={() => select(null)}>
                {note ? (
                  <div
                    ref={noteRef}
                    className="uipack__note"
                    aria-hidden="true"
                    data-placed={notePos ? "true" : undefined}
                    style={notePos ?? undefined}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <strong>{note.label}</strong>
                    <span>{note.detail}</span>
                  </div>
                ) : null}
                <svg
                  ref={wideRef}
                  className="uipack--wide"
                  // Opened, the drawing is never narrower than 800px, so
                  // labels stay readable on a phone; pan to see the rest.
                  style={expanded ? { width: `max(${zoom * 100}%, ${800 * zoom}px)` } : undefined}
                  viewBox={viewBox}
                  role="group"
                  aria-label={alt}
                >
                  <FigureScaleContext.Provider value={wideScale}>{children}</FigureScaleContext.Provider>
                </svg>
                {narrow ? (
                  <svg
                    ref={narrowRef}
                    className="uipack--narrow"
                    viewBox={narrowViewBox ?? viewBox}
                    role="group"
                    aria-label={alt}
                  >
                    <FigureScaleContext.Provider value={narrowScale}>{narrow}</FigureScaleContext.Provider>
                  </svg>
                ) : null}
              </div>
              {footer ? <div className="uipack__foot">{footer}</div> : null}
            </figure>
          </FigureHoverContext.Provider>
        </FigureMotionContext.Provider>
      </SelectionContext.Provider>
    </CanvasView>
  );
}
