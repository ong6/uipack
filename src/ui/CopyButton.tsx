"use client";

import { useEffect, useRef, useState } from "react";

const WORDS = { idle: "Copy", done: "Copied", failed: "Not copied" } as const;

/** Copies `text` and says so on the button for two seconds. Hidden where there is no JavaScript. */
export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<keyof typeof WORDS>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let next: keyof typeof WORDS = "done";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed"; // no permission, or a page that is not served over https
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button type="button" className="uipack-code__copy" data-state={state} onClick={copy}>
      <span aria-live="polite">{WORDS[state]}</span>
      <span className="uipack-ui-sr"> code</span>
    </button>
  );
}
