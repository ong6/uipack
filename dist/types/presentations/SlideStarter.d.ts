import type { PresentationTheme, SlideStarterData } from "./types";
import type { UiStyleId } from "../style";
export interface SlideStarterProps {
    slide: SlideStarterData;
    /** Light or dark for the starter and its speaker guide; omitted, they follow the page. */
    theme?: PresentationTheme;
    /** The style it is painted in (sets data-ui-style); omitted, the nearest ancestor's, else Technical. */
    uiStyle?: UiStyleId;
    showSpeech?: boolean;
    className?: string;
    onCopySpeech?: (text: string) => void;
}
export declare function SlideStarter({ slide, theme, uiStyle, showSpeech, className, onCopySpeech }: SlideStarterProps): import("react").JSX.Element;
