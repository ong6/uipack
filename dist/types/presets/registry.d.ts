/** Every preset with its default spec, for catalogues and tests. */
export declare const PRESETS: {
    readonly serviceMap: {
        readonly render: (spec?: import("./serviceMap").ServiceMapSpec, id?: string) => import("react").JSX.Element;
        readonly spec: import("./serviceMap").ServiceMapSpec;
        readonly name: "Service map";
    };
    readonly agentLoop: {
        readonly render: (spec?: import("./agentLoop").AgentLoopSpec, id?: string) => import("react").JSX.Element;
        readonly spec: import("./agentLoop").AgentLoopSpec;
        readonly name: "Agent loop";
    };
    readonly ragPipeline: {
        readonly render: (spec?: import("./ragPipeline").RagPipelineSpec, id?: string) => import("react").JSX.Element;
        readonly spec: import("./ragPipeline").RagPipelineSpec;
        readonly name: "RAG pipeline";
    };
    readonly skillLifecycle: {
        readonly render: (spec?: import("./skillLifecycle").SkillLifecycleSpec, id?: string) => import("react").JSX.Element;
        readonly spec: import("./skillLifecycle").SkillLifecycleSpec;
        readonly name: "Skill lifecycle";
    };
    readonly syncLoop: {
        readonly render: (spec?: import("./syncLoop").SyncLoopSpec, id?: string) => import("react").JSX.Element;
        readonly spec: import("./syncLoop").SyncLoopSpec;
        readonly name: "Sync loop";
    };
    readonly beforeAfter: {
        readonly render: (spec?: import("./beforeAfter").BeforeAfterSpec, id?: string) => import("react").JSX.Element;
        readonly spec: import("./beforeAfter").BeforeAfterSpec;
        readonly name: "Before and after";
    };
    readonly pipeline: {
        readonly render: (spec?: import("./pipeline").PipelineSpec, id?: string) => import("react").JSX.Element;
        readonly spec: import("./pipeline").PipelineSpec;
        readonly name: "Pipeline";
    };
};
export type PresetName = keyof typeof PRESETS;
