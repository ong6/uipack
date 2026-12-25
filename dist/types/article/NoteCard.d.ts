import { type ReactNode } from "react";
export type NoteStatus = "published" | "planned";
export interface NoteCardProps {
    /** The article's URL. Required unless the note is planned. */
    href?: string;
    title: ReactNode;
    /** One or two sentences. Clamped to three lines on screen; the full text stays in the link's name. */
    description: ReactNode;
    /** ISO date, "2026-08-30", shown as "30 Aug 2026". */
    date?: string;
    /** Reading time in minutes, shown as "7 min read". */
    minutes?: number;
    /** A short label above the title, e.g. the layer: "Inference". */
    kicker?: ReactNode;
    /** "planned" draws a dashed box that is not a link and says `plannedLabel`. Default "published". */
    status?: NoteStatus;
    /** What a planned card says instead of its date. Default "Coming next". */
    plannedLabel?: string;
    /** Words after the minutes. Default "min read". */
    minutesLabel?: string;
    id?: string;
    className?: string;
}
export declare function NoteCard({ href, title, description, date, minutes, kicker, status, plannedLabel, minutesLabel, id, className, }: NoteCardProps): import("react").JSX.Element;
export interface NoteClusterProps {
    /** The group's name, e.g. "My notes on serving and product". Drawn uppercase. */
    label: ReactNode;
    /** One short line under the label. */
    note?: ReactNode;
    /** The cards, as data. Or pass NoteCard elements as children. */
    notes?: NoteCardProps[];
    children?: ReactNode;
    /** The number after the label. Default: how many cards there are. `false` hides it. */
    count?: number | false;
    /**
     * Break out of the text column to the figure slot: `--uipack-article-wide`, default
     * min(56rem, 100cqi − 2.5rem), centred on the column. It needs `container-type: inline-size` on
     * the page area the column is centred in; without one the cluster keeps the column's width.
     */
    wide?: boolean;
    id?: string;
    className?: string;
}
export declare function NoteCluster({ label, note, notes, children, count, wide, id, className }: NoteClusterProps): import("react").JSX.Element;
