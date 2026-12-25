import { type Flow } from "./hover";
import { type Point } from "./geometry";
export type ConnectorKind = "request" | "response" | "change" | "accent";
export interface ConnectorProps {
    /** Polyline in user units; use `route()` to build an orthogonal one. */
    points: Point[];
    /** Marker prefix from `<Defs id>`; required for an arrowhead. */
    defs?: string;
    /**
     * One arrowhead at the last point. A request/response pair is one connector
     * drawn in the request direction; the response packet rides it `reverse`.
     */
    arrow?: boolean;
    dashed?: boolean;
    /** Colour the stroke and head by token kind. */
    kind?: ConnectorKind;
    /** Flow names for hover highlighting. */
    flow?: Flow;
    /** Id for tests or `<use>`. */
    id?: string;
    radius?: number;
    strokeWidth?: number;
    /**
     * Units the path stops short of its first and last point, so the line and
     * its head never touch a node border. Default 2 at both ends; the head end
     * gets 2 more so the tip sits clear.
     */
    inset?: number | [number, number];
}
export declare function connectorStroke(kind?: ConnectorKind): string;
export declare function Connector({ points, defs, arrow, dashed, kind, flow, id, radius, strokeWidth, inset, }: ConnectorProps): import("react").JSX.Element;
