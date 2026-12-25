import type { CSSProperties } from "react";
/**
 * The one voice of a drawing's small labels (lane heads, chips, step titles): the label face in the
 * style's weight, tracking and case (`--ui-label-weight`, `-tracking`, `-case`, read through
 * theme.css; the fallbacks serve a static file and a bare svg). Spread on a `<text>`. The words stay
 * as written in the markup, so a copy, a search and a screen reader get words, not capitals. Width
 * estimates hold either way: they use the mono advance, the same for both cases, and in a sans face
 * capitals are the wider of the two.
 */
export declare const labelVoice: {
    readonly fontFamily: "var(--uipack-mono)";
    readonly fontWeight: "var(--uipack-label-weight, 500)";
    readonly letterSpacing: "var(--uipack-label-tracking, .06em)";
    readonly style: CSSProperties;
};
