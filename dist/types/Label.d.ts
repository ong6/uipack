export interface LabelProps {
    x: number;
    y: number;
    text: string;
    anchor?: "start" | "middle" | "end";
    accent?: boolean;
    size?: number;
    /** Mono is the default; sans for a sentence. */
    font?: "mono" | "sans";
}
/** Text with a page-coloured underlay so it can sit on a connector. */
export declare function Label({ x, y, text, anchor, accent, size: size0, font }: LabelProps): import("react").JSX.Element;
