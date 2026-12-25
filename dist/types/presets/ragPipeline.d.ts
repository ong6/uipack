import { type FigureMeta, type Item, type PresetParts } from "./shared";
export interface RagPipelineSpec {
    figure: FigureMeta;
    sources: Item[];
    /** Ingest stages, left to right, ending in the index. */
    ingest: Item[];
    index: Item;
    query: Item;
    /** Query stages, left to right; the first one reads the index. */
    stages: Item[];
    answer: Item;
}
export declare const defaultRagPipeline: RagPipelineSpec;
export declare function ragPipelineParts(spec: RagPipelineSpec | undefined, id: string): PresetParts;
export declare const ragPipeline: (spec?: RagPipelineSpec, id?: string) => import("react").JSX.Element;
