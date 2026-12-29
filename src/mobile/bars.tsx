"use client";
import { type ReactNode, type Ref, useRef } from "react";
import { useIsoLayoutEffect } from "../env";
import { classes } from "../ui/links";
import { BackIcon } from "./icons";

export interface AppBarAction {
  /** What it does, for a screen reader. */
  label: string;
  icon: ReactNode;
  onClick: () => void;
}
export interface AppBarProps {
  /** The page's `h1`. A long one takes a second line, then ends in an ellipsis. */
  title: ReactNode;
  /** With a `LargeTitle` on the page: what the bar says until that has scrolled away. A date, or nothing. */
  rest?: ReactNode;
  /** Shows the back arrow. Leave it out on a top-level page. */
  onBack?: () => void;
  backLabel?: string;
  /** Two at most. More go in a sheet behind one. */
  actions?: readonly AppBarAction[];
  /** The heading, to focus when the page changes. */
  titleRef?: Ref<HTMLHeadingElement>;
  className?: string;
}

/** The bar at the top of a page: back, the title, and what is rarely needed. */
export function AppBar({ title, rest, onBack, backLabel = "Back", actions = [], titleRef, className }: AppBarProps) {
  return (
    <header className={classes("uipack-appbar", className)}>
      {onBack && (
        // The next page has this button too, and the second click of a double click would press it.
        <button type="button" aria-label={backLabel} onClick={(e) => e.detail < 2 && onBack()}>
          <BackIcon />
        </button>
      )}
      <h1 ref={titleRef} tabIndex={-1}>
        {rest && <span className="uipack-appbar__rest">{rest}</span>}
        <span className="uipack-appbar__title">{title}</span>
      </h1>
      {actions.map((a) => (
        <button key={a.label} type="button" aria-label={a.label} onClick={a.onClick}>
          {a.icon}
        </button>
      ))}
    </header>
  );
}

/** Writes an element's height on the app, so a message can sit above it however tall its text makes it. */
function useFoot<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useIsoLayoutEffect(() => {
    const foot = ref.current!;
    const app = foot.closest<HTMLElement>(".uipack-mobile");
    if (!app) return;
    const write = () => app.style.setProperty("--uipack-foot", `${foot.offsetHeight}px`);
    write();
    const watch = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(write);
    watch?.observe(foot);
    return () => {
      watch?.disconnect();
      app.style.removeProperty("--uipack-foot");
    };
  }, []);
  return ref;
}

export interface ActionDockProps {
  /** One main button, and at most one other. A line of text may go above them. */
  children: ReactNode;
  /** Two buttons side by side. They stack by themselves when their words need the room. */
  row?: boolean;
  className?: string;
}
/** The page's action, under the thumb. It stays in view and rests at the foot of a short page. */
export function ActionDock({ children, row, className }: ActionDockProps) {
  return (
    <div ref={useFoot<HTMLDivElement>()} className={classes("uipack-dock", className)} data-row={row || undefined}>
      {children}
    </div>
  );
}

export interface TabBarItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** The same icon filled, for the place on screen. */
  iconOn?: ReactNode;
  href: string;
}
export interface TabBarProps {
  /** Three to five top-level places. An action is not a place. */
  items: readonly TabBarItem[];
  /** The id of the place on screen. */
  current: string;
  label?: string;
  className?: string;
}
/** The app's top-level places. Show it on those pages only; a page deeper down has Back instead. */
export function TabBar({ items, current, label = "Main", className }: TabBarProps) {
  return (
    <nav ref={useFoot<HTMLElement>()} className={classes("uipack-tabbar", className)} aria-label={label}>
      {items.map((t) => (
        <a key={t.id} href={t.href} aria-current={t.id === current ? "page" : undefined}>
          {(t.id === current && t.iconOn) || t.icon}
          <span>{t.label}</span>
        </a>
      ))}
    </nav>
  );
}
