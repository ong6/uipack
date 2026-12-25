import { type ReactNode } from "react";
import type { ObjectKind } from "./scene-list";
/**
 * A subject a site builds itself, for one uipack does not have. The site writes the builder;
 * uipack loads Three.js, owns the canvas and renderer, draws it in ink line art and plays it like
 * a built-in subject. When a second site needs the subject, the builder moves into uipack as a kind.
 */
export interface ObjectSceneSubject {
    /** Names the subject (the stage's `data-kind`). Keep it stable: a new id builds a new scene. */
    id: string;
    /**
     * Builds the subject under the built-in contract (src/objects/LOOK.md, "Adding a subject"): a
     * `THREE.Group` sitting on y = -1, every mesh tagged with `userData.inkRole`, one accent part,
     * motion in `userData.animate(ms)`. It is handed the Three.js module uipack loaded, so the site
     * imports no `three`. Called once per scene build, read when the scene builds.
     *
     * Deliberately untyped (`THREE: any`, returns `object`): uipack's types never import `three`, so a
     * TypeScript site without `@types/three` keeps passing with `skipLibCheck: false`. A site with
     * `@types/three` types its own builder (docs/objects.md, "A site's own subject").
     */
    build: (kit: {
        THREE: any;
    }) => object;
    /**
     * The labelled 2D drawing's marks: SVG children in a 360 × 214 viewBox, stroked in the ink
     * colour (`className="soft"` for the faint lines, `"accent"` for the one accent part). It shows
     * until the scene paints, and when none can. Without it the drawing is the label alone.
     */
    drawing?: ReactNode;
}
export interface ObjectSceneProps {
    /** A built-in subject. Pass `kind` or `subject`. */
    kind?: ObjectKind;
    /** A subject the site builds itself; it takes precedence over `kind`. */
    subject?: ObjectSceneSubject;
    label: string;
    active?: boolean;
    /**
     * Build the scene and paint its first frame while it is not `active`, and keep it when `active`
     * goes false, so it is ready before a reader reaches it and plays at once when it turns active.
     * A page of several scenes sets it on the ones before and after the playing one, no more (each
     * holds a WebGL context). Default false: an inactive scene holds no WebGL context.
     */
    preload?: boolean;
    /**
     * What stands in where the scene has not painted. `"drawing"` (default): the still 2D line
     * drawing, which the scene fades in over; a tile that never mounts a scene (`active={false}` with
     * no `preload`) keeps it. `"none"`: nothing until the scene paints. Either way the drawing shows
     * when the scene cannot be drawn (no WebGL, a lost context, scripting off).
     */
    placeholder?: "none" | "drawing";
    /**
     * Light or dark for this scene, whatever the page is. Omitted, it follows the page: the scene is
     * drawn in the page's paper, ink and accent (`--object-paper`, `--object-ink`, `--object-accent`)
     * and redrawn when they change.
     */
    theme?: "light" | "dark";
    /** Compact embeds can keep playback while leaving Open canvas to the library page. */
    controls?: "full" | "playback";
    /** Reveal the host page behind the artwork, in either theme. */
    surface?: "styled" | "page";
}
/** Framework-independent player. The scene is mounted once, including in Open canvas. */
export declare function ObjectScene(props: ObjectSceneProps): import("react").JSX.Element;
