import { Exploded, Figure, type ExplodedLayer } from "../../src";

// Exploded layers: an abstract thing drawn as an object you can take apart. Adapted from the
// exploded hardware plates in Dan Hollick's Making Software (a floppy disk's shells, liners and
// disk on dashed guides, each named on a leader). Made ours for abstract subjects: the layers of
// a skill, toned by the figure's flow hues and textures, with the one accent on the layer the
// claim is about. Neutral content: how any agent skill loads.

const LAYERS: ExplodedLayer[] = [
  { label: "Description", sub: "always in context", tone: "accent" },
  { label: "Instructions", sub: "loads when it fires", tone: "request" },
  { label: "References", sub: "read if needed", tone: "response", texture: "dots" },
  { label: "Scripts", sub: "run, not read", tone: "change", texture: "hatch" },
];

export function ExplodedLayersFigure({ number }: { number: string }) {
  return (
    <Figure
      number={number}
      eyebrow="Exploded layers"
      title="A skill loads in layers, and only the top one is always paid for"
      caption="Read it top down. The description sits in every session so the agent knows when to reach for the skill; the instructions load when it fires; references are read only when a step needs them, and scripts run without their code entering the context at all."
      controls={false}
      viewBox="0 0 1120 696"
      narrow={<Exploded x={100} y={70} w={130} d={70} gap={84} layers={LAYERS} labelSide="right" leader={16} />}
      narrowViewBox="0 0 360 420"
      alt="A skill drawn as four stacked plates pulled apart on dashed guides. From the top: the description, highlighted, always in context; the instructions, loaded when the skill fires; references, read if needed; scripts, run but not read."
    >
      <Exploded x={560} y={150} w={260} d={140} gap={128} layers={LAYERS} leader={120} />
    </Figure>
  );
}
