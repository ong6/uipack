import type { ReactNode } from "react";
import type { ObjectKind } from "./scene-list";
/** One scene library, one mounted preview. Consumers own routing. */
export declare function AnimationWorkspace({ library, children, theme, }: {
    library: ReactNode;
    children: ReactNode;
    /** Omitted, the workspace follows the page. */
    theme?: "light" | "dark";
}): import("react").JSX.Element;
/** The object library beside one live preview. The consumer owns the chosen kind (and its URL). */
export declare function ObjectGallery({ kind, theme, onChange, }: {
    kind: ObjectKind;
    theme?: "light" | "dark";
    onChange: (kind: ObjectKind) => void;
}): import("react").JSX.Element;
