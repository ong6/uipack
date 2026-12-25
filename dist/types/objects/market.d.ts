export declare const MARKET_BARS = 64;
export declare const MARKET_BAR_MS = 480;
export declare const MARKET_LOOP_MS: number;
export declare function marketBar(index: number): {
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
};
