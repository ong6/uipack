import { type ConnectorKind } from "./Connector";
import { type Flow } from "./hover";
import type { Point } from "./geometry";
export interface BusStub {
    /** Position along the trunk (y for a vertical bus, x for a horizontal one). */
    at: number;
    /** Where the stub ends: the node edge's x (vertical bus) or y (horizontal). */
    to: number;
    flow?: Flow;
    /** Arrowhead at the node end: only for a stub that enters a node, never one that leaves it. */
    arrow?: boolean;
}
export interface BusProps {
    axis?: "v" | "h";
    /** Trunk position: x for vertical, y for horizontal. */
    at: number;
    /** Trunk extent along its axis. */
    from: number;
    to: number;
    stubs: BusStub[];
    kind?: ConnectorKind;
    flow?: Flow;
    /** Marker prefix from `<Defs id>`, needed by any stub with `arrow`. */
    defs?: string;
    /** Draw a junction dot where each stub meets the trunk. Default true. */
    dots?: boolean;
    id?: string;
}
/** Points of one stub, trunk junction first, node edge last. */
export declare function busStub(props: Pick<BusProps, "axis" | "at">, stub: BusStub): Point[];
/** Points of every stub, in order, for packets to ride. */
export declare function busStubs(props: Pick<BusProps, "axis" | "at" | "stubs">): Point[][];
/**
 * A trunk with stubs and a junction dot at each join. Stubs carry no
 * arrowhead unless they enter a node; direction comes from the packets.
 */
export declare function Bus({ axis, at, from, to, stubs, kind, flow, defs, dots, id }: BusProps): import("react").JSX.Element;
