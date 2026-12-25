import * as THREE from "three";
/**
 * An open book with a page turning, for Ink line art. Returns a Studio subject: a group with
 * `userData.animate(time)`, `loopDuration`, `restTime`, `pose`, `phase`, `style` and `look`.
 */
export declare function reading(): THREE.Group<THREE.Object3DEventMap>;
