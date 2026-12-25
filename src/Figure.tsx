import { CanvasView } from "./CanvasView";
import { useFigureEntrance } from "./entrance";
import { useIsoLayoutEffect, useLatest, usePrefersReducedMotion } from "./env";
import { BOXES, flowsIn, highlight } from "./highlight";
import { SelectionContext, type SelectedItem } from "./selection";
import { useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode, createElement } from "react";
import {
  FigureChromeContext,
  FigureLayoutWidthContext,
  FigureMotionContext,
  type FigureChrome,
  type FigureMotion,
} from "./context";
import { Signature, SignatureContext } from "./FigureSignature";
import { Legend, type LegendItem } from "./Legend";
import { FigureHoverContext, isPointer, type FigureHover } from "./hover";
import { FigureScaleContext, DEFAULT_RENDER_WIDTH, NARROW_SWITCH_MAX, fontFloor, useCanvasWidth } from "./scale";
import { useRovingFocus } from "./roving";
import type { UiStyleId } from "./style";
import { watchSeen } from "./visibility";

export interface FigureProps {
  /** Allow opening a zoomable canvas. Default: true, except under quiet chrome. */
  expandable?: boolean;
  /**
   * Tool chrome. "full": Open canvas and the legend as given. "quiet": no Open canvas, and no
   * legend with fewer than two entries (a one-entry key explains nothing). Default "full".
   */
  chrome?: FigureChrome;
  /** "Figure 01" or "Fig. 3". Rendered mono, in the style's label case, before the eyebrow title. */
  number?: string;
  /** Short mono topic after the number: "What is Habitat?". */
  eyebrow?: string;
  title?: string;
  /** Heading element for the title, so the figure fits the page outline. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5;
  caption?: string;
  legend?: LegendItem[];
  /** Show Replay and Pause. Hidden automatically under reduced motion. */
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
  /** Hold one mode, as any theme host does (it sets data-theme). Omitted, the figure follows the page around it. */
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
const ExpandGlyph = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path
      d="M7.25 1.5h3.25v3.25M10.5 1.5 7 5M4.75 10.5H1.5V7.25M1.5 10.5 5 7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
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
  const site = useContext(SignatureContext);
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
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<SelectedItem | null>(null);
  const [hoverFlow, setHoverFlow] = useState<string | null>(null);
  const [hoverKind, setHoverKind] = useState<string | null>(null);
  // Lighting a flow tells it from the others. When the figure names only one, that would light
  // everything, so the box's own links are traced instead (below) and the flow stays unlit.
  const oneFlow = useCallback(() => !!canvasRef.current && flowsIn(canvasRef.current).size === 1, []);
  const setFlow = useCallback((flow: string | null) => setHoverFlow(flow && oneFlow() ? null : flow), [oneFlow]);
  const select = useCallback(
    (item: SelectedItem | null) => setSelected(item?.flow && oneFlow() ? { ...item, flow: undefined } : item),
    [oneFlow],
  );
  const hover = useMemo<FigureHover>(
    () => ({ flow: selected?.flow ?? hoverFlow, kind: hoverKind, setFlow, setKind: setHoverKind }),
    [hoverFlow, hoverKind, selected, setFlow],
  );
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

  const drawings = useCallback(() => [wideRef.current, narrowRef.current].filter((s): s is SVGSVGElement => !!s), []);

  // Packets run only while someone can see them. Each drawing is watched on its own: off screen, in
  // a hidden tab, or the one of wide and narrow that is not displayed, its clock stops, and goes on
  // from there once it shows. No render: scrolling past a figure costs it nothing.
  const unseen = useRef(new WeakSet<SVGSVGElement>());
  const playingRef = useLatest(playing);
  const run = useCallback(
    (s: SVGSVGElement) => {
      if (typeof s.pauseAnimations !== "function") return;
      if (playingRef.current && !unseen.current.has(s)) s.unpauseAnimations();
      else s.pauseAnimations();
    },
    [playingRef],
  );
  // The canvas and the page hold different elements, so opening one starts over.
  useEffect(() => drawings().forEach(run), [playing, expanded, drawings, run]);
  const hasNarrow = !!narrow;
  useEffect(() => {
    if (reduced) return;
    const stops = drawings().map((s) =>
      watchSeen(s, (seen) => {
        if (seen) unseen.current.delete(s);
        else unseen.current.add(s);
        run(s);
      }),
    );
    return () => stops.forEach((stop) => stop());
  }, [reduced, expanded, hasNarrow, drawings, run]);

  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const replay = useCallback(() => {
    for (const s of drawings()) if (typeof s.setCurrentTime === "function") s.setCurrentTime(0);
    setPlaying(true);
    setCycle((c) => c + 1);
  }, [drawings]);

  // In a figure of one flow, the box under the pointer (or the selected one) and its direct links.
  const lit = useRef<{ box: Element; clear: () => void } | null>(null);
  const trace = useCallback(
    (at: Element | null) => {
      const box = at && canvasRef.current?.contains(at) && oneFlow() ? at.closest(BOXES) : null;
      if (box === (lit.current?.box ?? null)) return;
      lit.current?.clear();
      const drawing = box?.closest(".uipack__canvas > svg");
      lit.current = box && drawing ? { box, clear: highlight(drawing, box) } : null;
    },
    [oneFlow],
  );
  const pinned = selected?.anchor;
  useEffect(() => {
    if (!pinned?.matches(BOXES)) return;
    trace(pinned);
    return () => trace(null);
  }, [pinned, trace]);
  const onPoint = (e: React.PointerEvent) => {
    if (isPointer(e) && !pinned) trace(e.type === "pointerleave" ? null : (e.target as Element));
  };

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
  const showOpen = expandable && !expanded;
  // Not in the open canvas, nor in a thumbnail, where it would be too small to read or press.
  const signature = site && !expanded && hostWidth === undefined ? <Signature {...site} /> : null;
  const key = <Legend items={legendItems} />;
  const hasHead = number || eyebrow || title || caption || showOpen || showControls;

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
                  {showOpen || showControls ? (
                    <div className="uipack__controls">
                      {showOpen ? (
                        <button
                          type="button"
                          className="uipack__ctl"
                          ref={opener}
                          aria-label="Open canvas"
                          title="Open canvas"
                          onClick={() => {
                            select(null);
                            setExpanded(true);
                          }}
                        >
                          <ExpandGlyph />
                        </button>
                      ) : null}
                      {showControls ? (
                        <>
                          <button
                            type="button"
                            className="uipack__ctl uipack__ctl--motion"
                            aria-label="Replay"
                            title="Replay"
                            onClick={replay}
                          >
                            <ReplayGlyph />
                          </button>
                          <button
                            type="button"
                            className="uipack__ctl uipack__ctl--motion"
                            aria-label={playing ? "Pause" : "Play"}
                            title={playing ? "Pause" : "Play"}
                            onClick={toggle}
                            aria-pressed={!playing}
                          >
                            {playing ? <PauseGlyph /> : <PlayGlyph />}
                          </button>
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
              <p className="uipack__sr" role="status">
                {note ? `${note.label}: ${note.detail}` : ""}
              </p>
              <div
                ref={canvasRef}
                className={`uipack__canvas uipack__canvas--${background}`}
                onClick={() => select(null)}
                onPointerOver={onPoint}
                onPointerLeave={onPoint}
              >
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
              {/* On the canvas's bottom edge, beside what it names; outside its scroll area, so it stays put. */}
              {signature && !footer ? (
                <div className="uipack__base">
                  {key}
                  {signature}
                </div>
              ) : (
                key
              )}
              {footer ? <div className="uipack__foot">{footer}</div> : null}
              {/* The frame's last line, so under a footer it has one of its own. */}
              {signature && footer ? <div className="uipack__base">{signature}</div> : null}
            </figure>
          </FigureHoverContext.Provider>
        </FigureMotionContext.Provider>
      </SelectionContext.Provider>
    </CanvasView>
  );
}
