import { type FigureMeta, type Item, type PresetParts } from "./shared";
export interface AgentLoopSpec {
    figure: FigureMeta;
    user: Item;
    agent: Item;
    tools: Item[];
    /** The deterministic check between the agent and what the user sees. */
    boundary: Item;
    output: Item;
    laneTitles?: [string, string, string];
}
export declare const defaultAgentLoop: AgentLoopSpec;
export declare function agentLoopParts(spec: AgentLoopSpec | undefined, id: string): PresetParts;
export declare const agentLoop: (spec?: AgentLoopSpec, id?: string) => import("react").JSX.Element;
