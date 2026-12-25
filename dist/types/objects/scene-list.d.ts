export type ObjectKind = "ai" | "contact" | "tennis" | "trading" | "server" | "travel" | "reading";
/** The object scenes, in gallery order: plain data, so a catalog can list them without loading the 3D code. */
export declare const objectScenes: {
    id: ObjectKind;
    title: string;
    description: string;
}[];
