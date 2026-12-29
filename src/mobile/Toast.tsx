"use client";
import { useEffect, useState } from "react";
import { giveBack, hideToast, useMessage, useSaid } from "./shell";

/** How long a message stays, in ms. One with an action stays longer, since it has to be read, decided and reached. */
const STAYS = { plain: 5000, action: 10_000 };

/**
 * Where messages show. The region is always there and starts empty, because a screen reader only announces
 * what changes in a region it already knows. The app has one, and each sheet one of its own: an open sheet
 * makes everything behind it inert.
 */
export function ToastRegion({ live }: { live: boolean }) {
  const message = useMessage();
  const said = useSaid();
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
        // No key: the next message changes the words of this one, and does not come in again.
        <div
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
                const { action, from } = shown;
                setHeld(false);
                hideToast();
                action!.onClick();
                // This button is gone. The one that brought the message is where the reader was.
                giveBack(from);
              }}
            >
              {shown.action.label}
            </button>
          )}
        </div>
      )}
      {live && said && (
        <span key={said.id} className="uipack-said">
          {said.text}
        </span>
      )}
    </div>
  );
}
