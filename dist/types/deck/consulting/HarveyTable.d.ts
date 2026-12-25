import type { ReactNode } from "react";
/**
 * A Harvey ball: 0 (empty) to 4 (full) quarters. Its level is also in the accessible name; an empty
 * `label` marks it decorative (the key's balls sit beside their word), hidden from assistive tech.
 */
export declare function HarveyBall({ level, size, label }: {
    level: number;
    size?: number;
    label?: string;
}): import("react").JSX.Element;
export interface HarveyColumn {
    key: string;
    label: ReactNode;
    /** `harvey` cells take 0–4; `text` cells take any node. Default `harvey`. */
    kind?: "harvey" | "text";
    /** CSS width, e.g. "14%". */
    width?: string;
}
export interface HarveyRow {
    label: ReactNode;
    /** A short line under the row label. */
    detail?: ReactNode;
    cells: Record<string, number | ReactNode>;
    /** The recommended row: marked with a tag and an accent bar, not colour alone. */
    highlight?: boolean;
    /** Tag text on a highlighted row. Default "Recommended". */
    tag?: ReactNode;
}
export interface HarveyTableProps {
    columns: readonly HarveyColumn[];
    rows: readonly HarveyRow[];
    /** Header of the row-label column. */
    corner?: ReactNode;
    /** Show the 0–4 key under the table. Default true. */
    showKey?: boolean;
    /** What a full ball means: "Full ball = best". */
    keyNote?: ReactNode;
}
/** Options × criteria: Harvey balls (0–4) and text cells, with one row marked as the recommendation. */
export declare function HarveyTable({ columns, rows, corner, showKey, keyNote, }: HarveyTableProps): import("react").JSX.Element;
