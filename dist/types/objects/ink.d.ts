import * as THREE from "three";
/**
 * The tone a part's faces take. `paper`: the page's own tone (lifted a little in dark). `shade`: a
 * toned face for secondary bodies (housings, a can's lid). `dark`: a solid ink fill for small dense
 * parts (holes, LEDs, a pin head). `accent`: the subject's one accent part.
 */
export type InkRole = "paper" | "shade" | "dark" | "accent";
export declare const inkRoles: readonly InkRole[];
/** The page roles a scene is drawn in, as sRGB numbers. */
export interface InkColors {
    paper: number;
    ink: number;
    accent: number;
    /** What faces take on a dark page: its raised surface. Omitted, the paper a step toward the ink. */
    face?: number;
}
/**
 * What builders paint parts in when they do not tag them: the renderer reads a role back from
 * these (exact `accent` → accent; a near-black → shade; anything else → paper). Tags win.
 */
export declare const INK_BUILD_PALETTE: {
    readonly paper: 15986663;
    readonly ink: 2695967;
    readonly muted: 8746862;
    readonly accent: 2313890;
};
/** Line widths in CSS pixels, the same at every size and pixel ratio. */
export declare const INK_WIDTHS: {
    readonly silhouette: 2;
    readonly crease: 1.1;
    readonly accentCrease: 1;
};
/** Every width on a dark page: light lines on dark spread, so the same width reads heavier there. */
export declare const INK_DARK_WIDTH = 0.75;
/**
 * A part's role: the mesh's `userData.inkRole`, else its material's, else read from the material's
 * colour (INK_BUILD_PALETTE). A `glow` part (an LED) is a solid ink dot.
 */
export declare function inkRoleOf(mesh: THREE.Object3D, material?: THREE.Material): InkRole;
export interface InkScene {
    /** The canvas's CSS size, so silhouettes and lines keep their pixel widths. */
    setSize: (width: number, height: number) => void;
    /** Restyle the scene in new page colours (a theme change); no shader recompiles. */
    setColors: (colors: InkColors) => void;
}
/**
 * Redraw a built subject in ink line art, in place. Call after the subject is built (and its
 * contact shadows added); it keeps animating, since parts that move are restyled where they are and
 * only parts that never move relative to their nearest moving ancestor are merged.
 */
export declare function inkify(root: THREE.Object3D, colors?: InkColors): InkScene;
/**
 * The scene's paper, ink, accent and dark-page face, resolved on `element` (the stage) the way its
 * CSS resolves them: `--object-paper`, `--object-ink`, `--object-accent` and `--object-face`
 * (src/objects/objects.css maps them to the page's roles). Computed style already holds the
 * inherited light or dark half, so no theme is passed. Read at mount and again whenever it changes.
 */
export declare function readInkColors(element: HTMLElement): InkColors;
