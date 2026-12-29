"use client";
import { useEffect, useState } from "react";
import { hideToast, useMessage } from "./shell";

/** How long a message stays, in ms. One with an action stays longer, since it has to be read, decided and reached. */
const STAYS = { plain: 5000, action: 10_000 };

/**
 * Where messages show. The region is always there and starts empty, because a screen reader only announces
 * what changes in a region it already knows. The app has one, and each sheet one of its own: an open sheet
 * makes everything behind it inert.
 */
export function ToastRegion({ live }: { live: boolean }) {
  const message = useMessage();
  const [held, setHeld] = useState(false);
  const shown = live ? message : null;
  useEffect(() => {
    if (!shown || held) return;
    const t = setTimeout(hideToast, shown.action ? STAYS.action : STAYS.plain);
    return () => clearTimeout(t);
  }, [shown, held]);
  return (
    <div className="uipack-toast" role="status">
      {shown && (
        <div
          key={shown.id}
          className="uipack-toast__box"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <span>{shown.text}</span>
          {shown.action && (
            <button
              type="button"
              onClick={() => {
                const { onClick } = shown.action!;
                setHeld(false);
                hideToast();
                onClick();
              }}
            >
              {shown.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
