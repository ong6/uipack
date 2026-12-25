import type { PresentationTheme, SpeechGuide as SpeechGuideData } from "./types";
export declare function estimateSpeechSeconds(say: string): number;
export declare function formatSpeechGuide(speech: SpeechGuideData): string;
export interface SpeakerGuideProps {
    speech: SpeechGuideData;
    slideTitle?: string;
    onCopy?: (text: string) => void;
    className?: string;
    /** Omitted, the guide follows the page. */
    theme?: PresentationTheme;
}
export declare function SpeakerGuide({ speech, slideTitle, onCopy, className, theme }: SpeakerGuideProps): import("react").JSX.Element;
