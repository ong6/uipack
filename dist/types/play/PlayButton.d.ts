import type { Playback } from "./usePlayback";
export interface PlayButtonProps {
    /** What it drives: a `Playback` returned by `usePlayback`. */
    playback: Pick<Playback, "phase" | "canPlay" | "toggle">;
    /** What it plays, read after the word on the button: `the count` gives "Replay the count". */
    label: string;
    className?: string;
}
/**
 * Replay, Pause or Play for a figure driven by `usePlayback`. Its width is held by the longest word,
 * so nothing beside it moves. Absent under reduced motion, in print and without JavaScript.
 */
export declare function PlayButton({ playback, label, className }: PlayButtonProps): import("react").JSX.Element;
