/** A layer's colour job: one of the four flow hues, the figure's one accent, or plain ink. */
export type ExplodedTone = "plain" | "request" | "response" | "change" | "error" | "accent";
/** A fill that tells layers apart without another colour. */
export type ExplodedTexture = "none" | "dots" | "hatch" | "grid";
export interface ExplodedLayer {
    /** Two or three words, set in mono on the leader, in the style's label case. */
    label: string;
    /** What the layer does or costs, in muted text under the label. */
    sub?: string;
    /** Default "plain". At most one layer per figure takes "accent". */
    tone?: ExplodedTone;
    /** Default "none". */
    texture?: ExplodedTexture;
}
/** Neighbouring layers that belong together, bracketed on the side away from the labels. */
export interface ExplodedGroup {
    label: string;
    /** Muted lines under the label. */
    sub?: string[];
    /** First and last layer it spans, top layer 0. */
    from: number;
    to: number;
}
export interface ExplodedProps {
    /** Centre of the top layer's top face. */
    x: number;
    y: number;
    /** Plate width (along the right-going axis) and depth (along the left-going axis), in units. */
    w: number;
    d: number;
    /** Vertical distance between layers, pulled apart. */
    gap: number;
    /** Plate thickness. Default 12. */
    thickness?: number;
    /** Top layer first. */
    layers: ExplodedLayer[];
    /** Where the leaders go. Default "alternate": first right, then left. */
    labelSide?: "alternate" | "right" | "left";
    /** Brackets naming runs of layers. With groups, labels go to one side: `labelSide`, else the right. */
    groups?: ExplodedGroup[];
    /** Leader length from the plate's corner to its label. Default 96. */
    leader?: number;
    /** Label size in units, before the figure's text floor. Default 12. */
    size?: number;
}
type Pt = {
    x: number;
    y: number;
};
export interface ExplodedPlate {
    /** Centre of the top face. */
    c: Pt;
    /** Top face corners: back, right, front, left. */
    top: [Pt, Pt, Pt, Pt];
    side: "right" | "left";
    /** Where the leader leaves the plate and where its label starts. */
    from: Pt;
    to: Pt;
}
/**
 * Isometric geometry of an exploded stack: each plate's top face, the corner its leader leaves
 * from and where its label sits. Pure, so a narrow drawing or a test can read it.
 */
export declare function explodedGeometry({ x, y, w, d, gap, layers, labelSide, leader, }: Pick<ExplodedProps, "x" | "y" | "w" | "d" | "gap" | "layers" | "labelSide" | "leader">): ExplodedPlate[];
/**
 * An exploded stack: the layers of one thing (a skill, a request, a context window) pulled apart
 * along a vertical axis, each named on a leader. The abstract counterpart of an exploded
 * hardware drawing: what the thing is made of, top to bottom, and which part matters. Tones and
 * textures come from the figure's theme; the accent layer is the one the figure is about.
 */
export declare function Exploded({ x, y, w, d, gap, thickness, layers, labelSide: side0, groups, leader, size: size0, }: ExplodedProps): import("react").JSX.Element;
export {};
