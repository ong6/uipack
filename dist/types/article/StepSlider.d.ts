import type { ReactNode } from "react";
export interface StepSliderStep {
    /** Unique within its track; part of the radio's id (`<slider id>-<track id>-<step id>`). */
    id: string;
    /** The notch's label and the radio's accessible name. Short: it sits under a notch and may wrap to two lines. */
    label: ReactNode;
    /** What this level adds. */
    adds: ReactNode;
    /** What this level costs. */
    costs: ReactNode;
}
export interface StepSliderTrack {
    /** Unique within the slider; part of the radio group's name (`<slider id>-<track id>`). */
    id: string;
    /** The track's name, e.g. "Knowledge"; names its radio group. */
    label: ReactNode;
    /** The steps, left to right, 3 to 7. */
    steps: StepSliderStep[];
    /** The step chosen at first. Default: the first. */
    defaultStep?: string;
    /** The id of the recommended step: it carries `markLabel` above its notch and in its panel. */
    mark?: string;
}
export type StepSliderHeadingLevel = 2 | 3 | 4 | 5 | 6 | "none";
export interface StepSliderProps {
    /** Scopes every radio name and id inside; unique on the page. Letters, digits, - and _. */
    id: string;
    /** The figure's name, e.g. "How much harness?". Drawn uppercase; names the whole group. */
    label: ReactNode;
    /** One short line under the label, e.g. "Move each slider to see what a level adds and costs." */
    note?: ReactNode;
    /** The sliders, 1 to 3. */
    tracks: StepSliderTrack[];
    /** The text of the recommended step's mark. Default "recommended". */
    markLabel?: ReactNode;
    /** The label of the first panel row. Default "Adds". */
    addsLabel?: ReactNode;
    /** The label of the second panel row. Default "Costs". */
    costsLabel?: ReactNode;
    /** The label's element: "none" (default) a `p`, out of the outline like the other parts' labels; a number, that heading. */
    headingLevel?: StepSliderHeadingLevel;
    /** Break out of the text column to the figure slot (`--uipack-article-wide`), like a wide NoteCluster. */
    wide?: boolean;
    className?: string;
}
export declare function StepSlider({ id, label, note, tracks, markLabel, addsLabel, costsLabel, headingLevel, wide, className, }: StepSliderProps): import("react").JSX.Element;
