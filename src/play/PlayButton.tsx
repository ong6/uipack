import type { Playback } from "./usePlayback";

export interface PlayButtonProps {
  /** What it drives: a `Playback`, or the `Race` of a figure on `useRace`. */
  playback: Pick<Playback, "phase" | "canPlay" | "toggle">;
  /** What it plays, read after the word on the button: `the count` gives "Replay the count". */
  label: string;
  className?: string;
}

/**
 * Replay, Pause or Play for a figure driven by `usePlayback` or `useRace`. Its width is held by the longest word,
 * so nothing beside it moves. Absent under reduced motion, in print and without JavaScript.
 */
export function PlayButton({ playback, label, className }: PlayButtonProps) {
  const word = playback.phase === "playing" ? "Pause" : playback.phase === "paused" ? "Play" : "Replay";
  return (
    <button
      type="button"
      className={["uipack-play-btn", className].filter(Boolean).join(" ")}
      data-off={playback.canPlay ? undefined : ""}
      disabled={!playback.canPlay}
      aria-label={`${word} ${label}`}
      onClick={playback.toggle}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        {word === "Pause" ? (
          <path d="M5.5 3.5v9M10.5 3.5v9" />
        ) : word === "Play" ? (
          <path data-solid="" d="M4.5 3v10l8-5z" />
        ) : (
          <path d="M12.7 6.1A5.2 5.2 0 1 0 13.2 8.6M13 2.8v3.5H9.5" />
        )}
      </svg>
      <span className="uipack-play-btn__word" data-hold="Replay">
        {word}
      </span>
    </button>
  );
}
