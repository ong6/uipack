"use client";
import { type PointerEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { useIsoLayoutEffect, useLatest } from "../env";
import { classes } from "../ui/links";
import { CloseIcon } from "./icons";
import { giveBack, openSheet, useSheets } from "./shell";
import { ToastRegion } from "./Toast";

/** Focus lands here once, when the question appears. */
const first = (b: HTMLButtonElement | null) => b?.focus();
/** How far the sheet is pulled down before letting go closes it, in px. */
const PULL = 80;

export interface BottomSheetProps {
  title: string;
  /** Render the sheet to open it, and stop rendering it here. */
  onClose: () => void;
  children: ReactNode;
  /**
   * There is something to lose, so closing asks first. "auto" finds out by itself, from the first thing typed or
   * chosen in a field: enough for a plain form.
   */
  unsaved?: boolean | "auto";
  /** The words for that question. */
  askText?: { ask: string; keep: string; discard: string };
  closeLabel?: string;
  className?: string;
}
/**
 * A sheet from the bottom, for a short task that belongs to the page behind it. X, the phone's Back, a tap
 * outside and a pull on its header close it. It is a modal `<dialog>`: focus stays inside and goes back.
 */
export function BottomSheet({
  title,
  onClose,
  children,
  unsaved,
  askText = { ask: "Discard your changes?", keep: "Keep editing", discard: "Discard" },
  closeLabel = "Close",
  className,
}: BottomSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const changed = useRef(false);
  /** A form of the app sent itself with method="dialog": it closes on purpose. */
  const sent = useRef(false);
  const from = useRef<number | null>(null);
  /** Where the reader was when the question came. */
  const before = useRef<Element | null>(null);
  const id = useId();
  const [asking, setAsking] = useState(false);
  const [self, setSelf] = useState<HTMLDialogElement | null>(null);
  const top = useSheets().at(-1)?.dialog === self;
  const close = useLatest(onClose);
  const pull = (y: number) => {
    if (dialog.current) dialog.current.style.translate = y > 0 ? `0 ${y}px` : "";
  };
  const question = useRef<HTMLDivElement>(null);
  const hold = (on: boolean) => {
    for (const e of question.current?.parentElement?.children ?? [])
      if (e !== question.current && !e.matches(".uipack-toast")) e.toggleAttribute("inert", on);
  };
  const keep = () => {
    hold(false);
    setAsking(false);
    const field = before.current;
    const there = field instanceof HTMLElement && field !== document.body && dialog.current?.contains(field);
    (there ? field : heading.current)?.focus({ preventScroll: true });
  };
  const toLose = () => unsaved === true || (unsaved === "auto" && changed.current);
  const ask = () => {
    pull(0);
    // Asked again, by Back or Escape: the question goes, and nothing is lost.
    if (asking) keep();
    else if (toLose()) {
      before.current = document.activeElement;
      setAsking(true);
    } else close.current();
  };
  const latestAsk = useLatest(ask);
  // The question is a dialog in a dialog: the form behind it waits.
  useIsoLayoutEffect(() => {
    if (asking) hold(true);
  }, [asking]);

  useIsoLayoutEffect(() => {
    const d = dialog.current!;
    const back = document.activeElement;
    if (!d.open) d.showModal();
    // The title, not the X: it says where the reader is, and draws no ring round a button nobody chose.
    heading.current?.focus({ preventScroll: true });
    setSelf(d);
    const leave = openSheet({ dialog: d, ask: () => latestAsk.current() });
    return () => {
      leave();
      d.close();
      // Safari gives a tapped button no focus, so there is nothing to give back there: the title takes it.
      if (back?.isConnected) giveBack(back);
      // What opened it can go in the same moment, such as the button on a page that was empty.
      queueMicrotask(() => document.activeElement === document.body && giveBack(null));
    };
  }, []);

  // The on-screen keyboard covers the page without making it smaller on iOS, and on Android unless the page asks.
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const fit = () => {
      const under = Math.max(0, window.innerHeight - view.height - view.offsetTop);
      dialog.current?.style.setProperty("--uipack-keyboard", `${under > 60 ? Math.round(under) : 0}px`);
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, []);

  const drag = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if ((e.target as Element).closest("button")) return;
      from.current = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (from.current !== null) pull(e.clientY - from.current);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const y = from.current === null ? 0 : e.clientY - from.current;
      from.current = null;
      if (y > PULL) ask();
      else pull(0);
    },
    onPointerCancel: () => {
      from.current = null;
      pull(0);
    },
  };
  return (
    <dialog
      ref={dialog}
      className={classes("uipack-bottomsheet", className)}
      aria-labelledby={id}
      // Escape is taken here, before the browser: Chromium lets a page refuse `cancel` once, and the next one closes
      // the sheet with everything in it. What is open inside the sheet has its own Escape first.
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented || e.nativeEvent.isComposing) return;
        if ((e.target as Element).closest("dialog") !== e.currentTarget) return;
        if (e.currentTarget.querySelector("[popover]:popover-open")) return;
        e.preventDefault();
        if (!e.repeat) ask();
      }}
      // Back where the browser owns it.
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        ask();
      }}
      onSubmit={(e) => {
        const by = (e.nativeEvent as SubmitEvent).submitter;
        const how = by?.getAttribute("formmethod") ?? (e.target as Element).getAttribute("method");
        sent.current = how?.toLowerCase() === "dialog";
      }}
      // Closed from outside React: by <form method="dialog">, or by a browser that did not wait for the answer.
      onClose={(e) => {
        const d = e.currentTarget;
        if (e.target !== d || d.open) return;
        if (sent.current || !toLose()) return close.current();
        d.showModal();
        if (asking) question.current?.querySelector("button")?.focus();
        else ask();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ask();
      }}
    >
      <div
        className="uipack-bottomsheet__body"
        onInput={() => (changed.current = true)}
        onChange={() => (changed.current = true)}
      >
        <header {...drag}>
          <h2 id={id} ref={heading} tabIndex={-1}>
            {title}
          </h2>
          <button type="button" aria-label={closeLabel} onClick={ask}>
            <CloseIcon />
          </button>
        </header>
        {children}
        {asking && (
          <div ref={question} className="uipack-bottomsheet__ask" role="alertdialog" aria-label={askText.ask}>
            <p>{askText.ask}</p>
            <div>
              <button type="button" className="uipack-btn" ref={first} onClick={keep}>
                {askText.keep}
              </button>
              <button type="button" className="uipack-btn uipack-btn--danger" onClick={() => close.current()}>
                {askText.discard}
              </button>
            </div>
          </div>
        )}
        <ToastRegion live={top} />
      </div>
    </dialog>
  );
}
