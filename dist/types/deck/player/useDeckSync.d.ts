import type { DeckPosition, DeckSlide } from "../types";
import type { DeckView } from "./usePosition";
export interface DeckSyncOptions {
    /** The deck ID: the channel's name. */
    id: string;
    view: DeckView;
    viewRef: {
        readonly current: DeckView;
    };
    commit: (next: DeckView) => void;
    go: (index: number, step?: number) => void;
    slides: DeckSlide[];
    onPositionChange?: (position: DeckPosition & {
        id: string;
    }) => void;
}
export declare function useDeckSync({ id, view, viewRef, commit, go, slides, onPositionChange }: DeckSyncOptions): void;
