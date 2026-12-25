import { type Flow } from "./hover";
import { type Point } from "./geometry";
import { type TokenKind, type TokenShape } from "./tokens";
export interface PacketProps {
    /** Same points as the Connector it rides. */
    points: Point[];
    kind?: TokenKind;
    shape?: TokenShape;
    /** Seconds for one trip. */
    dur?: number;
    /** Seconds before the first trip; negative starts mid-path. */
    delay?: number;
    /**
     * Where the static token sits under reduced motion or before mount, 0..1
     * along the trip. Default spreads packets that share a path by their
     * `delay`: `(0.5 + delay / dur) mod 1`.
     */
    at?: number;
    r?: number;
    /** Ride the path backwards (a response). */
    reverse?: boolean;
    radius?: number;
    /** Flow names for hover highlighting. */
    flow?: Flow;
    /**
     * Units the trip stops short of the connector's source end and its
     * arrowhead end (in the connector's own direction, whatever `reverse`
     * says), so the token never sits on a node border or an arrowhead.
     * Default `r + 2` and 12.
     */
    trim?: [number, number];
    /**
     * Pop out at the start of each trip and shrink away at the end, as if the
     * token leaves one box and is drawn into the next. Default true; false
     * keeps a constant size.
     */
    emerge?: boolean;
    id?: string;
}
/** Seconds of the pop at the start of a trip and of the shrink at its end. */
export declare const PACKET_POP = 0.28;
export declare const PACKET_SINK = 0.32;
/**
 * The scale keyframes of one trip, as SMIL attributes: 0 to a slight
 * overshoot and back to 1 (ease out), a hold, then an accelerating shrink to
 * 0. The pop and the shrink last the same seconds whatever the trip's length,
 * capped at a fifth of the trip each so a short hop still travels.
 */
export declare function packetScaleKeys(dur: number): {
    values: string;
    keyTimes: string;
    keySplines: string;
};
/**
 * A token moving along a polyline with SMIL `animateMotion`. It pops out as
 * it leaves and shrinks away as it arrives (`emerge`), on the same clock as
 * the motion. Under
 * prefers-reduced-motion it renders once at `at` and never moves. Pause and
 * Replay come from the enclosing Figure, which drives the SVG timeline
 * (pauseAnimations, setCurrentTime), so offsets survive a replay.
 */
export declare function Packet({ points, kind, shape, dur, delay, at, r, reverse, radius, flow, trim: t, emerge, id, }: PacketProps): import("react").JSX.Element;
