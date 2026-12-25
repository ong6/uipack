import type * as THREE from "three";
import type { ObjectKind } from "./scene-list";
export type { ObjectKind };
/** Builds one subject (called with no arguments; an optional palette parameter is fine). */
export type SubjectBuilder = () => THREE.Group;
/**
 * A site's own builder (ObjectScene's `subject`): the same contract as a built-in one, but handed
 * the Three.js module uipack loaded, so the site never imports three or owns a renderer. Untyped
 * on the site's side (ObjectSceneSubject), so it is trusted to return a group.
 */
export type SiteSubjectBuilder = (kit: {
    THREE: typeof THREE;
}) => object;
/**
 * Build a subject at its first frame: a kind's, or a site's from its builder (given `three`, the
 * loaded module). Null when there is none (a kind without a subject yet, or neither given).
 */
export declare function createObject(subject: ObjectKind | SiteSubjectBuilder | undefined, three?: typeof THREE): THREE.Group | null;
/** Free every GPU resource under a subject: geometries, materials and their textures. */
export declare function disposeObject(root: THREE.Object3D): void;
