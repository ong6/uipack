"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { classes } from "./links";

export interface CommandMenuItem {
  label: string;
  /** Where it goes, when it is a page. */
  href?: string;
  /** One line under the label. It is searched too. */
  hint?: string;
  /** The heading it is listed under. */
  group?: string;
  /** More words that find it. */
  keywords?: string[];
  /** Opens in a new tab. */
  external?: boolean;
}

export interface CommandMenuProps {
  items: readonly CommandMenuItem[];
  placeholder?: string;
  /** The key that opens it with ⌘ or Ctrl. Default "k"; `false` for none. */
  hotkey?: string | false;
  /** What choosing an item does, after the menu has closed. Without it, the item's `href` opens. */
  onSelect?: (item: CommandMenuItem) => void;
  /** The button's word, and the menu's name. Default "Search". */
  label?: string;
  className?: string;
}

type Cmdk = typeof import("cmdk");

let loading: Promise<Cmdk | null> | undefined;
/**
 * cmdk, fetched the first time somebody reaches for the menu. The import sits directly in a `try`:
 * bundlers then treat the package as optional, so an app without cmdk still builds and can use the
 * rest of `uipack/ui`.
 */
async function importCmdk(): Promise<Cmdk | null> {
  try {
    const peer = await import("cmdk");
    // A Vite production build can resolve an absent optional peer to an empty module.
    if (!peer.Command || !peer.useCommandState) throw new Error("Missing cmdk exports");
    return peer;
  } catch (error) {
    loading = undefined; // the next opening tries again
    console.error("uipack/ui: CommandMenu needs the cmdk package (npm install cmdk).", error);
    return null;
  }
}
const loadCmdk = () => (loading ??= importCmdk());

const never = () => () => {};
const modifier = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl");
const modifierOnServer = () => "Ctrl";

function open(item: CommandMenuItem) {
  if (!item.href) return;
  if (item.external) window.open(item.href, "_blank", "noopener,noreferrer");
  else window.location.assign(item.href);
}

/**
 * A search button and the menu it opens, with ⌘K or Ctrl K. The menu is cmdk inside the browser's own
 * `<dialog>`: focus stays in it, Escape closes it and focus goes back to the button. Install `cmdk` to
 * use it; it is loaded when the menu is first needed.
 */
export function CommandMenu({
  items,
  placeholder = "Search",
  hotkey = "k",
  onSelect,
  label = "Search",
  className,
}: CommandMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const [isOpen, setOpen] = useState(false);
  // undefined: not loaded yet; null: it could not be loaded.
  const [cmdk, setCmdk] = useState<Cmdk | null>();
  const mod = useSyncExternalStore(never, modifier, modifierOnServer);
  const height = useVisibleHeight(isOpen);

  const load = useCallback(() => {
    loadCmdk().then((found) => setCmdk(() => found));
  }, []);
  const show = useCallback(() => {
    load();
    setOpen(true);
  }, [load]);
  const close = useCallback(() => dialog.current?.close(), []);

  useEffect(() => {
    const el = dialog.current;
    if (!isOpen || !el || el.open) return;
    el.showModal();
    // The browser focuses the first thing it can, which is cmdk's own box. If cmdk is still loading, autoFocus does it later.
    el.querySelector("input")?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (event: KeyboardEvent) => {
      // The modifier goes down before the letter: a head start on loading.
      if (event.key === "Meta" || event.key === "Control") load();
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() === hotkey.toLowerCase()) {
        event.preventDefault();
        if (event.repeat) return;
        if (dialog.current?.open) close();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, load, show, close]);

  const choose = (item: CommandMenuItem) => {
    close(); // first, so the page is scrollable and focus is back before anything moves
    (onSelect ?? open)(item);
  };

  return (
    <>
      <button
        type="button"
        className={classes("uipack-command-open", className)}
        aria-haspopup="dialog"
        aria-keyshortcuts={hotkey ? `Meta+${hotkey.toUpperCase()} Control+${hotkey.toUpperCase()}` : undefined}
        onClick={show}
        onPointerEnter={load}
        onFocus={load}
      >
        <Glass />
        <span className="uipack-command-open__word">{label}</span>
        {hotkey ? (
          <kbd aria-hidden="true">
            {mod} {hotkey.toUpperCase()}
          </kbd>
        ) : null}
      </button>
      <dialog
        ref={dialog}
        className="uipack-command"
        aria-label={label}
        style={height ? ({ "--uipack-command-height": `${height}px` } as CSSProperties) : undefined}
        onClose={() => setOpen(false)}
        // A click on the backdrop closes it; a drag that started inside and ended there does not.
        onPointerDown={(event) => {
          pressedOutside.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (pressedOutside.current && event.target === event.currentTarget) close();
        }}
      >
        {!isOpen ? null : cmdk ? (
          <Palette cmdk={cmdk} items={items} placeholder={placeholder} label={label} onChoose={choose} onClose={close} />
        ) : (
          <div className="uipack-command__wait">
            <p role="status">{cmdk === null ? "Search could not be loaded." : "Loading search"}</p>
            <CloseButton onClose={close} />
          </div>
        )}
      </dialog>
    </>
  );
}

function Palette({
  cmdk: { Command, useCommandState },
  items,
  placeholder,
  label,
  onChoose,
  onClose,
}: {
  cmdk: Cmdk;
  items: readonly CommandMenuItem[];
  placeholder: string;
  label: string;
  onChoose: (item: CommandMenuItem) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const typed = search.trim();
  // In the order given; items without a group come first, under no heading.
  const groups = new Map<string, { item: CommandMenuItem; key: string }[]>([["", []]]);
  items.forEach((item, index) => {
    const group = item.group ?? "";
    if (!groups.has(group)) groups.set(group, []);
    // cmdk tells items apart by this value, so two with the same label need the index.
    groups.get(group)!.push({ item, key: `${item.label} ${index}` });
  });
  const row = ({ item, key }: { item: CommandMenuItem; key: string }) => (
    <Command.Item
      key={key}
      value={key}
      keywords={[item.hint ?? "", item.group ?? "", ...(item.keywords ?? [])]}
      onSelect={() => onChoose(item)}
    >
      <span className="uipack-command__label">
        {item.label}
        {item.external ? (
          <>
            <span className="uipack-ui-out" aria-hidden="true">
              ↗
            </span>
            <span className="uipack-ui-sr"> (opens in a new tab)</span>
          </>
        ) : null}
      </span>
      {item.hint ? <span className="uipack-command__hint">{item.hint}</span> : null}
    </Command.Item>
  );
  return (
    <Command label={label} loop vimBindings={false}>
      <div className="uipack-command__field">
        <Glass />
        <Command.Input autoFocus value={search} onValueChange={setSearch} placeholder={placeholder} />
        <CloseButton onClose={onClose} />
      </div>
      <Command.List label="Results">
        <Command.Empty>{typed ? `Nothing matches “${typed}”.` : "Nothing to search yet."}</Command.Empty>
        {[...groups].map(([group, rows]) =>
          group ? (
            <Command.Group key={group} heading={group}>
              {rows.map(row)}
            </Command.Group>
          ) : (
            rows.map(row)
          ),
        )}
      </Command.List>
      <div className="uipack-command__keys" aria-hidden="true">
        <span>
          <kbd>↑</kbd> <kbd>↓</kbd> move
        </span>
        <span>
          <kbd>Enter</kbd> open
        </span>
        <span>
          <kbd>Esc</kbd> close
        </span>
      </div>
      <ResultCount useCommandState={useCommandState} typed={typed} />
    </Command>
  );
}

/** Says how many results there are once typing pauses, not on every key. */
function ResultCount({ useCommandState, typed }: { useCommandState: Cmdk["useCommandState"]; typed: string }) {
  const count = useCommandState((state) => state.filtered.count);
  const [said, setSaid] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSaid(typed ? `${count} ${count === 1 ? "result" : "results"}` : ""), 450);
    return () => clearTimeout(timer);
  }, [count, typed]);
  return (
    <div className="uipack-ui-sr" aria-live="polite">
      {said}
    </div>
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" className="uipack-command__close" onClick={onClose}>
      Close
    </button>
  );
}

function Glass() {
  return (
    <svg className="uipack-command__glass" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <circle cx="7" cy="7" r="4.75" />
      <path d="M10.5 10.5 14 14" />
    </svg>
  );
}

/** A phone's keyboard shrinks the visible part of the window, not the window: the menu ends above the keys. */
function useVisibleHeight(active: boolean): number | undefined {
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const view = window.visualViewport;
    if (!active || !view) return;
    const measure = () => setHeight(Math.round(view.height));
    measure();
    view.addEventListener("resize", measure);
    return () => view.removeEventListener("resize", measure);
  }, [active]);
  return height;
}
