import type { LegendItem } from "../Legend";
import { type FigureMeta, type Item, type PresetParts } from "./shared";
export interface PipelineSpec {
    figure: FigureMeta;
    stages: Item[];
    /** A queue drawn after stage `after` (0-based), with `depth` waiting slots. */
    queue?: Item & {
        after: number;
        depth?: number;
    };
    laneTitle?: string;
    /**
     * The key under the drawing. Default: "Inline" and "Queued" when there is a queue, none without
     * one. Pass your own entries, or `false` to hide it.
     */
    legend?: LegendItem[] | false;
}
export declare const defaultPipeline: PipelineSpec;
export declare function pipelineParts(spec: PipelineSpec | undefined, id: string): PresetParts;
export declare const pipeline: (spec?: PipelineSpec, id?: string) => import("react").JSX.Element;
