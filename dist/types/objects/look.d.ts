import * as THREE from "three";
export interface FramingOptions {
    /** Share of the frame's height the subject's projected bounds fill. Default 0.62. */
    fill?: number;
    /** Cap on the share of the frame's width, so wide subjects do not run to the edges. Default 0.78. */
    maxWidth?: number;
    /** Lift the subject's centre above the frame's centre, as a share of the frame's height. Default 0.02. */
    lift?: number;
    /** Which poses the bounds cover: the rest pose, or the whole loop (default for looping scenes). */
    sample?: "rest" | "loop";
}
export interface CameraOptions {
    /** Default perspective. */
    projection?: "orthographic" | "perspective";
    /** Vertical field of view in degrees, for perspective. Default 30. */
    fov?: number;
    /** Degrees the camera looks down on the subject. Default 0 (straight on). */
    pitch?: number;
    /** Degrees the camera orbits to the subject's right. Default 0. */
    yaw?: number;
}
export interface ContactShadowOptions {
    /** Weight at rest, 0..1 (the renderer draws it as a faint ink ellipse; 0.5 is full strength). Default 0.42. */
    opacity?: number;
    /** Footprint relative to the subject's base. Default 1.3. */
    spread?: number;
    /** Local Y of the floor; default the subject's lowest point at rest. */
    y?: number;
}
export interface ObjectLook {
    /** Fit the camera to the subject (default), or false to keep a fixed frame. */
    framing?: FramingOptions | false;
    camera?: CameraOptions;
    /** One faint ellipse under the whole subject, in the root's own floor plane. */
    contactShadow?: boolean | ContactShadowOptions;
}
export interface ResolvedLook {
    framing: Required<FramingOptions> | false;
    camera: Required<CameraOptions>;
    contactShadow: (Required<Omit<ContactShadowOptions, "y">> & {
        y?: number;
    }) | false;
}
/** The look mount.ts applies: the defaults, then the subject's own. */
export declare function resolveLook(look: ObjectLook | undefined): ResolvedLook;
/**
 * A flat ellipse on a horizontal plane, centred at `(x, y, z)` in the parent's space: two triangles,
 * no shadow map, excluded from framing. The ink renderer redraws it as a faint hard-edged ellipse
 * and reads its `material.opacity` at draw time, so a builder can animate it.
 */
export declare function contactShadow(width: number, depth: number, options?: ContactShadowOptions & {
    x?: number;
    z?: number;
}): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial, THREE.Object3DEventMap>;
/** Place a contact shadow under the subject at its rest pose, in the root's own floor plane. */
export declare function addContactShadow(object: THREE.Object3D, options: Required<Omit<ContactShadowOptions, "y">> & {
    y?: number;
}): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial, THREE.Object3DEventMap> | null;
/** The camera's orientation for a look: yaw about Y, then pitch down. */
export declare function cameraRotation(camera: Required<CameraOptions>): THREE.Quaternion;
/**
 * The subject's points in the camera's view space (x right, y up, z toward the camera), over the
 * poses the framing samples. Measured once per mount; `fitCamera` re-fits from them on every resize.
 */
export declare function measureSubject(object: THREE.Object3D, rotation: THREE.Quaternion, times: number[]): Float32Array;
/** The times a framing samples: the rest pose, and eight poses round the loop when it loops. */
export declare function framingTimes(object: THREE.Object3D, framing: Required<FramingOptions>, restTime: number): number[];
export interface FitResult {
    /** The frame's half height in world units at the subject. */
    halfHeight: number;
    /** Share of the frame's height and width the subject spans. */
    fillHeight: number;
    fillWidth: number;
}
/**
 * Fit the camera so the subject's bounds fill `framing.fill` of the frame's height (never more than
 * `maxWidth` of its width), centred and lifted by `lift`. Orthographic or perspective.
 */
export declare function fitCamera(camera: THREE.OrthographicCamera | THREE.PerspectiveCamera, points: Float32Array, aspect: number, framing: Required<FramingOptions>, rotation: THREE.Quaternion): FitResult | null;
