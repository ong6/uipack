// src/presets/registry.ts
import { serviceMap, defaultServiceMap } from "./serviceMap.js";
import { agentLoop, defaultAgentLoop } from "./agentLoop.js";
import { ragPipeline, defaultRagPipeline } from "./ragPipeline.js";
import { skillLifecycle, defaultSkillLifecycle } from "./skillLifecycle.js";
import { syncLoop, defaultSyncLoop } from "./syncLoop.js";
import { beforeAfter, defaultBeforeAfter } from "./beforeAfter.js";
import { pipeline, defaultPipeline } from "./pipeline.js";
var PRESETS = {
  serviceMap: { render: serviceMap, spec: defaultServiceMap, name: "Service map" },
  agentLoop: { render: agentLoop, spec: defaultAgentLoop, name: "Agent loop" },
  ragPipeline: { render: ragPipeline, spec: defaultRagPipeline, name: "RAG pipeline" },
  skillLifecycle: { render: skillLifecycle, spec: defaultSkillLifecycle, name: "Skill lifecycle" },
  syncLoop: { render: syncLoop, spec: defaultSyncLoop, name: "Sync loop" },
  beforeAfter: { render: beforeAfter, spec: defaultBeforeAfter, name: "Before and after" },
  pipeline: { render: pipeline, spec: defaultPipeline, name: "Pipeline" }
};
export {
  PRESETS
};
