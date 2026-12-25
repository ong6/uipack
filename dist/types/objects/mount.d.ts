import type { ObjectKind, SiteSubjectBuilder } from "./scenes";
/**
 * Frame pacing: when the last paint was at `last` and a frame arrives at `time`, the new `last` if
 * this frame should paint, or null to skip it. Paints stay on an even grid of `interval` (a 120 Hz
 * display paints every other frame, never two then one).
 */
export declare function paceFrame(last: number, time: number, interval: number): number | null;
/** The stage's state, owned by the component and read by the scene on every frame. */
export interface ObjectStageFlags {
    active: boolean;
    paused: boolean;
    completed: boolean;
    reduced: boolean;
    zoom: number;
}
export interface ObjectSceneOptions {
    kind?: ObjectKind;
    /** A site's own subject (ObjectScene's `subject`), built instead of `kind`'s. */
    subject?: {
        id: string;
        build: SiteSubjectBuilder;
    };
    flags: ObjectStageFlags;
    /** The stage's root: the scene reads its colours there and mirrors the scene's phase on it. */
    host: () => HTMLElement | null;
    /** The WebGL scene drew its first frame (true), or was lost or never started (false). */
    onReady: (ready: boolean) => void;
    /** A play-once scene reached its rest pose. */
    onCompleted: () => void;
    /** Replay reset the paused and completed flags; mirror them in the UI. */
    onReplayed: () => void;
    /**
     * The loop saw reduced motion turn on before the stage did, and settled. The query's change
     * event can arrive seconds later on a busy main thread, so the stage re-reads the setting now
     * and hides its motion control with the motion.
     */
    onReducedMotion?: () => void;
}
/** Drives a mounted scene. Every method is a no-op until the scene has loaded, and after dispose. */
export interface ObjectSceneHandle {
    /** Request the next frame, if none is pending. */
    draw: () => void;
    /** Continue from where the clock stopped (after a pause, a hidden tab or leaving the viewport). */
    resume: () => void;
    /** Start the scene's motion again from the beginning. */
    replay: () => void;
    /** Paint the rest pose now (reduced motion). */
    settle: () => void;
    /** Re-fit the camera to the canvas and the stage's zoom. */
    resize: () => void;
    /** Re-read the page's colours and repaint (a theme change). */
    recolor: () => void;
    /** Cancel the pending frame. */
    stop: () => void;
    dispose: () => void;
}
export declare function mountObjectScene(canvas: HTMLCanvasElement, options: ObjectSceneOptions): ObjectSceneHandle;
