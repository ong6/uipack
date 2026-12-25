import { type FigureMeta, type Item, type PresetParts } from "./shared";
export interface SkillLifecycleSpec {
    figure: FigureMeta;
    author: Item;
    evaluate: Item & {
        baseline: string;
    };
    version: Item;
    consumers: Item[];
    feedback: Item;
}
export declare const defaultSkillLifecycle: SkillLifecycleSpec;
export declare function skillLifecycleParts(spec: SkillLifecycleSpec | undefined, id: string): PresetParts;
export declare const skillLifecycle: (spec?: SkillLifecycleSpec, id?: string) => import("react").JSX.Element;
