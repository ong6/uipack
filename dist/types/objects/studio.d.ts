import * as THREE from "three";
import { type ObjectLook } from "./look";
/** A play-once subject (Contact) reaches its rest pose here, then offers Replay. */
export declare const DURATION = 5400;
/** One subject's shot: how high the lens sits (pitch, degrees), how wide, and how close (fill). */
interface Shot {
    pitch: number;
    fov?: number;
    fill?: number;
    maxWidth?: number;
    lift?: number;
}
/** The camera and framing for a subject: one lens family, re-framed per subject. */
export declare function studioLook(shot?: Shot): ObjectLook;
export declare function contact(): THREE.Group<THREE.Object3DEventMap>;
export declare function tennis(): THREE.Group<THREE.Object3DEventMap>;
export declare function trading(): THREE.Group<THREE.Object3DEventMap>;
export declare function server(): THREE.Group<THREE.Object3DEventMap>;
export declare function travel(): THREE.Group<THREE.Object3DEventMap>;
export {};
