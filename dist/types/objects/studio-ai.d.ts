import * as THREE from "three";
/**
 * An open laptop running an agent session, for Ink line art. Returns a Studio subject: a group
 * with `userData.animate(time)`, `loopDuration`, `restTime`, `pose`, `phase`, `style` and `look`.
 */
export declare function ai(): THREE.Group<THREE.Object3DEventMap>;
