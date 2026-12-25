/** `clearLayers` returns the owner's layers to rest (no inline z-index or visibility left behind). */
export declare function useLayerFlight(clearLayers: () => void): {
    anims: import("react").RefObject<Animation[]>;
    settle: () => void;
    fly: (run: Animation[], land: () => void) => void;
};
