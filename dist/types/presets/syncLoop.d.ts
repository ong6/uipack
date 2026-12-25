import { type FigureMeta, type Item, type PresetParts } from "./shared";
export interface SyncLoopSpec {
    figure: FigureMeta;
    upstream: {
        label: string;
        sub?: string;
        items: Item[];
    };
    /** Repos that hold a copy. `hooks` names the two moments the copy syncs. `plugin` marks a read-only consumer. */
    consumers: (Item & {
        hooks?: [string, string];
        plugin?: boolean;
    })[];
    pull?: string;
    push?: string;
}
export declare const defaultSyncLoop: SyncLoopSpec;
export declare function syncLoopParts(spec: SyncLoopSpec | undefined, id: string): PresetParts;
export declare const syncLoop: (spec?: SyncLoopSpec, id?: string) => import("react").JSX.Element;
