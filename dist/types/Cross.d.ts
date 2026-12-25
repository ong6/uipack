import { type ConnectorKind } from "./Connector";
export interface CrossProps {
    /** Centre of the mark. */
    x: number;
    y: number;
    /** Half the mark's width in user units. Default 5. */
    r?: number;
    /** Colour by token kind; default the ink. */
    kind?: ConnectorKind;
}
/**
 * A ✕ where something stops: a lost message at the end of a dashed Connector
 * with `arrow={false}`, a dropped item, a refused call. End the connector
 * `r + 6` units short of where the line would have arrived.
 */
export declare function Cross({ x, y, r, kind }: CrossProps): import("react").JSX.Element;
