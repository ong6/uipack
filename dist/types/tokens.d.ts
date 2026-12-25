import type { CSSProperties } from "react";
export type TokenKind = "request" | "response" | "change" | "accent" | "neutral";
export type TokenShape = "square" | "circle" | "diamond" | "ring";
export declare const TOKEN_SHAPE: Record<TokenKind, TokenShape>;
export declare function tokenColor(kind: TokenKind): string;
export interface TokenProps {
    shape?: TokenShape;
    kind?: TokenKind;
    /** Half the token's width in user units. */
    r?: number;
    cx?: number;
    cy?: number;
    style?: CSSProperties;
}
/** The small shape that rides a connector or sits in a legend. */
export declare function Token({ shape, kind, r, cx, cy, style }: TokenProps): import("react").JSX.Element;
