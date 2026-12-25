import { type RefObject } from "react";
/** `rest` is the finished picture: before the first run, after every run, and wherever nothing moves. */
export type PlayPhase = "rest" | "playing" | "paused";
export interface PlaybackOptions {
    /** How long the story takes, in ms. */
    duration: number;
    /**
     * Draws the story at `p`, 0 (nothing has happened) to 1 (the finished picture). Called outside
     * React, once a frame, so write to refs. `p` also runs backwards, quickly, before a run.
     */
    draw: (p: number) => void;
    /** Plays by itself the first time the figure is seen. Default true. */
    auto?: boolean;
    /**
     * How much of the figure must be on screen before it plays by itself. Default 0.35. A figure too tall
     * for that plays once it fills most of the screen.
     */
    threshold?: number;
    /**
     * The part that has to be on screen, where the figure is more than its story: the chart above a long
     * table. Asked once the figure is on the page. Default: the whole figure.
     */
    part?: () => Element | null;
    /** Wait this long after it is seen, in ms. Default 200. */
    delay?: number;
    /** How long the finished picture takes to clear before a run, in ms. 0 clears at once. */
    rewind?: number;
    /**
     * Names this telling, for a page the reader may come back to or load again: once it has played, it does
     * not start by itself again in this tab. `name@edition` is remembered across visits as well, until the
     * edition changes: a date, or a version of the data.
     */
    once?: string;
    /** Where a run starts, for one that need not tell everything. Asked as it starts. Default 0. */
    from?: () => number;
    /** Asked before every frame of a run: true holds the story where it is, for what is not on screen yet. */
    wait?: (p: number) => boolean;
    /** Called when a run reaches its end, or is cut short to it. */
    onLand?: () => void;
}
export interface Playback {
    phase: PlayPhase;
    /** False on the server, under reduced motion and where the host turned entrances off: show no controls. */
    canPlay: boolean;
    /** From the start when at rest, else on from where it stopped. */
    play: () => void;
    pause: () => void;
    toggle: () => void;
    /** Stop and show the finished picture. */
    land: () => void;
    /** Stop at `p` and hold it there. */
    seek: (p: number) => void;
}
/**
 * The life of a figure that plays its story. The finished picture is what the server renders and
 * what paints first. Once enough of the figure is on screen it clears, plays from the start once,
 * and rests finished. One that scrolls up from below is cleared just before it can be seen, and one
 * that was partly on screen as the page opened clears with the first scroll, so nobody reads an answer
 * and then watches it being wiped. Scrolling it away mid-run lands it, and so does another long story
 * starting: a page tells one at a time. Under reduced motion, or with
 * `<html data-uipack-entrance="off">`, it never leaves the finished picture.
 */
export declare function usePlayback(ref: RefObject<Element | null>, { duration, draw, auto, threshold, delay, rewind, once, from, part, wait, onLand }: PlaybackOptions): Playback;
