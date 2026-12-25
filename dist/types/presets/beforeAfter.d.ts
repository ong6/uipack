import { type FigureMeta, type Item, type PresetParts } from "./shared";
export interface BeforeAfterPanel {
    title: string;
    stages: Item[];
    /** Indices of stages that are new or changed; their inbound edge is accented. */
    changed?: number[];
}
export interface BeforeAfterSpec {
    figure: FigureMeta;
    before: BeforeAfterPanel;
    after: BeforeAfterPanel;
}
export declare const defaultBeforeAfter: BeforeAfterSpec;
export declare function beforeAfterParts(spec: BeforeAfterSpec | undefined, id: string): PresetParts;
export declare const beforeAfter: (spec?: BeforeAfterSpec, id?: string) => import("react").JSX.Element;
