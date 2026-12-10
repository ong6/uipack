import type { ReactNode } from "react";
import { cx, fail } from "./format";

/* StepSlider: one to three stepped sliders; each notch says what that level
   adds and what it costs. Plain markup with no hooks: each track is a native
   radio group, and article.css draws it as a line of notches, fills the line
   up to the chosen notch and shows the chosen step's panel with :has(), keyed
   per track by the data-n positions below, so renderToStaticMarkup output
   works with JavaScript off. Without :has() the radios stay native and every
   step's panel shows. The class contract is in docs/article.md. */

export interface StepSliderStep {
  /** Unique within its track; part of the radio's id (`<slider id>-<track id>-<step id>`). */
  id: string;
  /** The notch's label and the radio's accessible name. Short: it sits under a notch and may wrap to two lines. */
  label: ReactNode;
  /** What this level adds. */
  adds: ReactNode;
  /** What this level costs. */
  costs: ReactNode;
}

export interface StepSliderTrack {
  /** Unique within the slider; part of the radio group's name (`<slider id>-<track id>`). */
  id: string;
  /** The track's name, e.g. "Knowledge"; names its radio group. */
  label: ReactNode;
  /** The steps, left to right, 3 to 7. */
  steps: StepSliderStep[];
  /** The step chosen at first. Default: the first. */
  defaultStep?: string;
  /** The id of the recommended step: it carries `markLabel` above its notch and in its panel. */
  mark?: string;
}

export type StepSliderHeadingLevel = 2 | 3 | 4 | 5 | 6 | "none";

export interface StepSliderProps {
  /** Scopes every radio name and id inside; unique on the page. Letters, digits, - and _. */
  id: string;
  /** The figure's name, e.g. "How much harness?". Drawn uppercase; names the whole group. */
  label: ReactNode;
  /** One short line under the label, e.g. "Move each slider to see what a level adds and costs." */
  note?: ReactNode;
  /** The sliders, 1 to 3. */
  tracks: StepSliderTrack[];
  /** The text of the recommended step's mark. Default "recommended". */
  markLabel?: ReactNode;
  /** The label of the first panel row. Default "Adds". */
  addsLabel?: ReactNode;
  /** The label of the second panel row. Default "Costs". */
  costsLabel?: ReactNode;
  /** The label's element: "none" (default) a `p`, out of the outline like the other parts' labels; a number, that heading. */
  headingLevel?: StepSliderHeadingLevel;
  /** Break out of the text column to the figure slot (`--uipack-article-wide`), like a wide NoteCluster. */
  wide?: boolean;
  className?: string;
}

/** The stylesheet has one panel rule per position, so these are hard limits. */
const STEP_SLIDER_LIMITS = { tracks: [1, 3], steps: [3, 7] } as const;

const ID = /^[A-Za-z][\w-]*$/;
const present = (node: ReactNode) => node != null && node !== false && node !== "";

export function StepSlider({
  id,
  label,
  note,
  tracks,
  markLabel = "recommended",
  addsLabel = "Adds",
  costsLabel = "Costs",
  headingLevel = "none",
  wide,
  className,
}: StepSliderProps) {
  if (!id || !ID.test(id))
    fail("StepSlider", `\`id\` must start with a letter and use only letters, digits, - and _ (got "${id ?? ""}")`);
  const part = `StepSlider "${id}"`;
  if (!present(label)) fail(part, "give it a `label`");
  const [minTracks, maxTracks] = STEP_SLIDER_LIMITS.tracks;
  const [minSteps, maxSteps] = STEP_SLIDER_LIMITS.steps;
  if (!tracks || tracks.length < minTracks || tracks.length > maxTracks)
    fail(part, `give it ${minTracks} to ${maxTracks} tracks (got ${tracks?.length ?? 0})`);
  if (!present(markLabel)) fail(part, "`markLabel` cannot be empty");
  if (!present(addsLabel) || !present(costsLabel)) fail(part, "`addsLabel` and `costsLabel` cannot be empty");
  if (headingLevel !== "none" && ![2, 3, 4, 5, 6].includes(headingLevel))
    fail(part, `\`headingLevel\` must be "none" or 2 to 6 (got ${String(headingLevel)})`);

  const trackIds = new Set<string>();
  tracks.forEach((track, t) => {
    if (!track?.id || !ID.test(track.id)) fail(part, `track ${t} needs an \`id\` of letters, digits, - and _`);
    if (trackIds.has(track.id)) fail(part, `two tracks share the id "${track.id}"`);
    trackIds.add(track.id);
    const where = `${part}, track "${track.id}"`;
    if (!present(track.label)) fail(where, "give it a `label`");
    if (!track.steps || track.steps.length < minSteps || track.steps.length > maxSteps)
      fail(where, `give it ${minSteps} to ${maxSteps} steps (got ${track.steps?.length ?? 0})`);
    const stepIds = new Set<string>();
    track.steps.forEach((step, s) => {
      if (!step?.id || !ID.test(step.id)) fail(where, `step ${s} needs an \`id\` of letters, digits, - and _`);
      if (stepIds.has(step.id)) fail(where, `two steps share the id "${step.id}"`);
      stepIds.add(step.id);
      if (!present(step.label)) fail(where, `step "${step.id}" needs a \`label\``);
      if (!present(step.adds)) fail(where, `step "${step.id}" needs \`adds\``);
      if (!present(step.costs)) fail(where, `step "${step.id}" needs \`costs\``);
    });
    const ids = track.steps.map((s) => s.id).join(", ");
    if (track.defaultStep !== undefined && !stepIds.has(track.defaultStep))
      fail(where, `\`defaultStep\` "${track.defaultStep}" is not one of: ${ids}`);
    if (track.mark !== undefined && !stepIds.has(track.mark)) fail(where, `\`mark\` "${track.mark}" is not one of: ${ids}`);
  });

  const Label = headingLevel === "none" ? "p" : (`h${headingLevel}` as "h3");
  const labelId = `${id}-label`;

  return (
    <div
      id={id}
      className={cx("uipack-stepslider", wide && "uipack-stepslider--wide", className)}
      role="group"
      aria-labelledby={labelId}
    >
      <Label className="uipack-stepslider__label" id={labelId}>
        {label}
      </Label>
      {present(note) ? <p className="uipack-stepslider__note">{note}</p> : null}
      {tracks.map((track) => {
        const trackId = `${id}-${track.id}`;
        const chosen = track.defaultStep ?? track.steps[0].id;
        return (
          <div className="uipack-stepslider__track" key={track.id}>
            <p className="uipack-stepslider__track-label" id={`${trackId}-label`}>
              {track.label}
            </p>
            <div
              className="uipack-stepslider__rail"
              role="radiogroup"
              aria-labelledby={`${trackId}-label`}
              data-marked={track.mark !== undefined ? "" : undefined}
            >
              {track.steps.map((step, i) => {
                const stepId = `${trackId}-${step.id}`;
                const marked = step.id === track.mark;
                return (
                  // The radio sits inside its label, so a tap anywhere in the column picks it and focus never scrolls the page.
                  <label className="uipack-stepslider__step" key={step.id}>
                    <input
                      className="uipack-stepslider__input"
                      type="radio"
                      name={trackId}
                      id={stepId}
                      value={step.id}
                      defaultChecked={step.id === chosen}
                      aria-describedby={marked ? `${stepId}-mark ${stepId}-rows` : `${stepId}-rows`}
                      data-n={i + 1}
                    />
                    <span className="uipack-stepslider__notch" />
                    <span className="uipack-stepslider__text">{step.label}</span>
                    {/* Out of the radio's name (the step label alone); the panel's mark describes it instead. */}
                    {marked ? (
                      <span className="uipack-stepslider__mark" aria-hidden="true">
                        {markLabel}
                      </span>
                    ) : null}
                  </label>
                );
              })}
            </div>
            <div className="uipack-stepslider__panels">
              {track.steps.map((step, i) => {
                const stepId = `${trackId}-${step.id}`;
                return (
                  <div className="uipack-stepslider__panel" data-n={i + 1} key={step.id}>
                    <p className="uipack-stepslider__panel-head">
                      <span className="uipack-stepslider__panel-step">{step.label}</span>
                      {step.id === track.mark ? (
                        <>
                          {" "}
                          <span className="uipack-stepslider__panel-mark" id={`${stepId}-mark`}>
                            {markLabel}
                          </span>
                        </>
                      ) : null}
                    </p>
                    <dl className="uipack-stepslider__rows" id={`${stepId}-rows`}>
                      <div className="uipack-stepslider__row">
                        <dt className="uipack-stepslider__row-label">{addsLabel}</dt>
                        <dd className="uipack-stepslider__row-text">{step.adds}</dd>
                      </div>
                      <div className="uipack-stepslider__row">
                        <dt className="uipack-stepslider__row-label">{costsLabel}</dt>
                        <dd className="uipack-stepslider__row-text">{step.costs}</dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
