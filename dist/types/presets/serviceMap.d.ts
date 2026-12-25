import { type FigureMeta, type Item, type PresetParts } from "./shared";
export interface ServiceMapSpec {
    figure: FigureMeta;
    /** Left lane. */
    clients: Item[];
    /** The boxed platform in the middle: a title, cells three per row, an optional full-width footer cell. */
    platform: {
        title: string;
        cells: Item[];
        footer?: Item;
    };
    /** Right lane. */
    resources: Item[];
    /** Optional change stream under the platform fanning out to sinks. */
    sinks?: {
        via: Item;
        items: Item[];
    };
    laneTitles?: [string, string, string];
}
export declare const defaultServiceMap: ServiceMapSpec;
export declare function serviceMapParts(spec: ServiceMapSpec | undefined, id: string): PresetParts;
export declare const serviceMap: (spec?: ServiceMapSpec, id?: string) => import("react").JSX.Element;
