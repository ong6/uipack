import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useLatest } from "./env";
import { useCanvasGestures, type CanvasZoom } from "./canvas-gestures";
import { createPortal } from "react-dom";
import { DIAGRAM_CARRIERS } from "./diagram-theme";

const CANVAS_TOKENS = ["--uipack-bg", "--uipack-surface", "--uipack-fg", "--uipack-muted", "--uipack-border", "--uipack-accent"];

/**
 * The mode in force at an element: its computed color-scheme, which every theme host sets. A scheme
 * that allows both is the OS's choice; none at all is light, the pack's default.
 */
function modeAt(el: Element): "light" | "dark" {
  const scheme = getComputedStyle(el).colorScheme ?? "";
  if (!/\bdark\b/.test(scheme)) return "light";
  return !/\blight\b/.test(scheme) || window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Native modal semantics: focus containment, Escape, and a deliberate return to the opener. */
export function CanvasView({
  open,
  onClose,
  title,
  children,
  zoom,
  theme,
  uiStyle,
  restoreFocus,
  layout,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  zoom: CanvasZoom;
  /** The figure's own mode. Omitted, the mode in force where the figure was. */
  theme?: string;
  /** The style of what it shows (data-ui-style), carried into the dialog, which sits in <body>. */
  uiStyle?: string;
  restoreFocus?: () => void;
  /** "figure" centres a drawing that is shorter than the canvas. */
  layout?: "figure";
}) {
  const content = useRef<HTMLDivElement>(null);
  const gestures = useCanvasGestures(content, open, zoom);
  const dialog = useRef<HTMLDialogElement>(null);
  // Left where the figure was: the dialog reads the mode and the diagram theme scope there.
  const anchor = useRef<HTMLSpanElement>(null);
  const actionsRef = useLatest(gestures);
  useEffect(() => {
    if (!open) return;
    const keyboard = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        target.isContentEditable ||
        target.closest("input, select, textarea")
      )
        return;
      // A zoom button becoming disabled can return focus to body. The modal
      // still owns keyboard shortcuts until it closes.
      if (!dialog.current?.contains(target) && target !== document.body) return;
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        actionsRef.current.step(1.25);
      }
      if (event.key === "-") {
        event.preventDefault();
        actionsRef.current.step(0.8);
      }
      if (event.key === "0") {
        event.preventDefault();
        actionsRef.current.reset();
      }
    };
    document.addEventListener("keydown", keyboard);
    return () => document.removeEventListener("keydown", keyboard);
  }, [open, actionsRef]);
  const closeRef = useLatest(onClose);
  const restoreRef = useLatest(restoreFocus);
  // On close: the latest restoreFocus, not the one from when the canvas opened; else the opener.
  const returnFocus = useCallback(
    (opener: HTMLElement | null) => (restoreRef.current ? restoreRef.current() : opener?.focus()),
    [restoreRef],
  );
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.showModal();
    return () => {
      document.body.style.overflow = previous;
      requestAnimationFrame(() => returnFocus(opener));
    };
  }, [open, returnFocus]);
  // The dialog sits in <body>, outside the host's token scope. Take the
  // tokens the figure inside it resolves, so a host palette applies.
  useEffect(() => {
    const node = dialog.current;
    if (!open || !node) return;
    // The theme scope's carriers first, so the figure inside the dialog resolves the same theme.
    const scope = anchor.current ? getComputedStyle(anchor.current) : null;
    for (const name of DIAGRAM_CARRIERS) {
      const value = scope?.getPropertyValue(name).trim();
      if (value) node.style.setProperty(name, value);
      else node.style.removeProperty(name);
    }
    // The figure's mode too, before the copies below are read: one in a dark band of a light page
    // opens dark. Only when it differs from the page's: data-theme makes the dialog a theme host,
    // which sets every role anew over the ones a site maps on :root.
    const mode = theme ?? (anchor.current ? modeAt(anchor.current) : undefined);
    if (mode && mode !== modeAt(document.body)) node.dataset.theme = mode;
    else delete node.dataset.theme;
    const source = node.querySelector<HTMLElement>(".uipack");
    if (!source) return;
    const style = getComputedStyle(source);
    for (const name of CANVAS_TOKENS) {
      const value = style.getPropertyValue(name).trim();
      if (value) node.style.setProperty(name, value);
      else node.style.removeProperty(name);
    }
  }, [open, theme]);
  if (!open || typeof document === "undefined") return <>{children}</>;
  return (
    <>
      <span ref={anchor} hidden />
      {createPortal(
        <dialog
          ref={dialog}
          className="uipack-canvas-dialog"
          data-ui-style={uiStyle}
          aria-label={title}
          onCancel={(e) => {
            e.preventDefault();
            closeRef.current();
          }}
        >
          <div className="uipack-canvas-toolbar">
            <strong>{title}</strong>
            <div>
              <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out (−)"
                disabled={zoom.value <= zoom.min}
                onClick={() => gestures.step(0.8)}
              >
                −
              </button>
              <span
                role="meter"
                aria-label="Zoom level"
                aria-valuemin={zoom.min * 100}
                aria-valuemax={zoom.max * 100}
                aria-valuenow={Math.round(zoom.value * 100)}
                aria-valuetext={`${Math.round(zoom.value * 100)}%`}
              >
                {Math.round(zoom.value * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in (+)"
                disabled={zoom.value >= zoom.max}
                onClick={() => gestures.step(1.25)}
              >
                +
              </button>
              <button type="button" title="Reset view (0)" onClick={gestures.reset}>
                Fit
              </button>
              <button type="button" onClick={onClose} autoFocus>
                Close canvas
              </button>
            </div>
          </div>
          <p className="uipack-canvas-hint">Pinch to zoom · Two-finger scroll · + / − to zoom · 0 to reset</p>
          <div ref={content} className={`uipack-canvas-content${layout ? ` uipack-canvas-content--${layout}` : ""}`}>
            {children}
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
