export type Vec3 = readonly [number, number, number];
export type SolidName = "tetrahedron" | "cube" | "octahedron" | "icosahedron" | "dodecahedron" | "prism";
export interface Solid {
    vertices: readonly Vec3[];
    edges: readonly (readonly [number, number])[];
}
export declare const SOLIDS: Record<SolidName, Solid>;
export declare const SOLID_NAMES: SolidName[];
/** Rotate about x, then y, then z (radians). */
export declare function rotate(v: Vec3, rx: number, ry: number, rz: number): Vec3;
export interface Projected {
    /** SVG path data for the edges facing the viewer. */
    near: string;
    /** SVG path data for the edges behind the solid's centre (drawn dashed). */
    far: string;
    /** Screen positions of the vertices, nearest last. */
    points: {
        x: number;
        y: number;
        z: number;
    }[];
}
/**
 * Project a solid, rotated, centred at (cx, cy) with circumradius `r`. An edge whose midpoint is
 * behind the centre plane goes in `far`.
 */
export declare function project(solid: Solid, cx: number, cy: number, r: number, rx: number, ry: number, rz: number): Projected;
/** A small seeded random generator (mulberry32), so a backdrop is the same on every render. */
export declare function seeded(seed: number): () => number;
export interface PolyhedronSpec {
    solid: SolidName;
    /** Centre, canvas pixels on 1920×1080. */
    x: number;
    y: number;
    /** Circumradius, canvas pixels. */
    size: number;
    /** `faint` (most), `ink` (a bolder one), `accent` (an accent wireframe). */
    tone: "faint" | "ink" | "accent";
    /** Mark the near vertices with accent dots. */
    dots?: boolean;
}
/** The slide's own padding (deck.css .uipack-deck-slide): the words sit inside it, the solids outside. */
export declare const SLIDE_MARGINS: {
    readonly top: 112;
    readonly right: 144;
    readonly bottom: 88;
    readonly left: 144;
};
export type Margins = {
    top: number;
    right: number;
    bottom: number;
    left: number;
};
/** How far a solid drifts from its home (`poseAt`), canvas pixels each way. */
export declare const DRIFT: {
    readonly x: 26;
    readonly y: 18;
};
/**
 * A scattered field of solids in the canvas margins, never over a slide's words: each one's circle,
 * its drift and a little air stay outside the box `margins` leaves, and what does not fit runs off
 * the canvas edge. One bolder icosahedron with accent vertices (the top right corner), one accent
 * wireframe (low left), two large faint ones mostly off either side, and the rest small and faint,
 * kept apart from one another.
 */
export declare function scatter(count: number, seed?: number, width?: number, height?: number, margins?: Margins): PolyhedronSpec[];
/**
 * Where a solid is at time `t` (seconds): its rotation and a slow drift about its home, both
 * derived from its index so every copy of the backdrop (each slide's layer) agrees at any moment.
 */
export declare function poseAt(spec: PolyhedronSpec, index: number, t: number): {
    rx: number;
    ry: number;
    rz: number;
    x: number;
    y: number;
};
