// src/article/StepSlider.tsx
import { cx, fail } from "./format.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var STEP_SLIDER_LIMITS = { tracks: [1, 3], steps: [3, 7] };
var ID = /^[A-Za-z][\w-]*$/;
var present = (node) => node != null && node !== false && node !== "";
function StepSlider({
  id,
  label,
  note,
  tracks,
  markLabel = "recommended",
  addsLabel = "Adds",
  costsLabel = "Costs",
  headingLevel = "none",
  wide,
  className
}) {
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
  const trackIds = /* @__PURE__ */ new Set();
  tracks.forEach((track, t) => {
    if (!track?.id || !ID.test(track.id)) fail(part, `track ${t} needs an \`id\` of letters, digits, - and _`);
    if (trackIds.has(track.id)) fail(part, `two tracks share the id "${track.id}"`);
    trackIds.add(track.id);
    const where = `${part}, track "${track.id}"`;
    if (!present(track.label)) fail(where, "give it a `label`");
    if (!track.steps || track.steps.length < minSteps || track.steps.length > maxSteps)
      fail(where, `give it ${minSteps} to ${maxSteps} steps (got ${track.steps?.length ?? 0})`);
    const stepIds = /* @__PURE__ */ new Set();
    track.steps.forEach((step, s) => {
      if (!step?.id || !ID.test(step.id)) fail(where, `step ${s} needs an \`id\` of letters, digits, - and _`);
      if (stepIds.has(step.id)) fail(where, `two steps share the id "${step.id}"`);
      stepIds.add(step.id);
      if (!present(step.label)) fail(where, `step "${step.id}" needs a \`label\``);
      if (!present(step.adds)) fail(where, `step "${step.id}" needs \`adds\``);
      if (!present(step.costs)) fail(where, `step "${step.id}" needs \`costs\``);
    });
    const ids = track.steps.map((s) => s.id).join(", ");
    if (track.defaultStep !== void 0 && !stepIds.has(track.defaultStep))
      fail(where, `\`defaultStep\` "${track.defaultStep}" is not one of: ${ids}`);
    if (track.mark !== void 0 && !stepIds.has(track.mark)) fail(where, `\`mark\` "${track.mark}" is not one of: ${ids}`);
  });
  const Label = headingLevel === "none" ? "p" : `h${headingLevel}`;
  const labelId = `${id}-label`;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      id,
      className: cx("uipack-stepslider", wide && "uipack-stepslider--wide", className),
      role: "group",
      "aria-labelledby": labelId,
      children: [
        /* @__PURE__ */ jsx(Label, { className: "uipack-stepslider__label", id: labelId, children: label }),
        present(note) ? /* @__PURE__ */ jsx("p", { className: "uipack-stepslider__note", children: note }) : null,
        tracks.map((track) => {
          const trackId = `${id}-${track.id}`;
          const chosen = track.defaultStep ?? track.steps[0].id;
          return /* @__PURE__ */ jsxs("div", { className: "uipack-stepslider__track", children: [
            /* @__PURE__ */ jsx("p", { className: "uipack-stepslider__track-label", id: `${trackId}-label`, children: track.label }),
            /* @__PURE__ */ jsx(
              "div",
              {
                className: "uipack-stepslider__rail",
                role: "radiogroup",
                "aria-labelledby": `${trackId}-label`,
                "data-marked": track.mark !== void 0 ? "" : void 0,
                children: track.steps.map((step, i) => {
                  const stepId = `${trackId}-${step.id}`;
                  const marked = step.id === track.mark;
                  return (
                    // The radio sits inside its label, so a tap anywhere in the column picks it and focus never scrolls the page.
                    /* @__PURE__ */ jsxs("label", { className: "uipack-stepslider__step", children: [
                      /* @__PURE__ */ jsx(
                        "input",
                        {
                          className: "uipack-stepslider__input",
                          type: "radio",
                          name: trackId,
                          id: stepId,
                          value: step.id,
                          defaultChecked: step.id === chosen,
                          "aria-describedby": marked ? `${stepId}-mark ${stepId}-rows` : `${stepId}-rows`,
                          "data-n": i + 1
                        }
                      ),
                      /* @__PURE__ */ jsx("span", { className: "uipack-stepslider__notch" }),
                      /* @__PURE__ */ jsx("span", { className: "uipack-stepslider__text", children: step.label }),
                      marked ? /* @__PURE__ */ jsx("span", { className: "uipack-stepslider__mark", "aria-hidden": "true", children: markLabel }) : null
                    ] }, step.id)
                  );
                })
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "uipack-stepslider__panels", children: track.steps.map((step, i) => {
              const stepId = `${trackId}-${step.id}`;
              return /* @__PURE__ */ jsxs("div", { className: "uipack-stepslider__panel", "data-n": i + 1, children: [
                /* @__PURE__ */ jsxs("p", { className: "uipack-stepslider__panel-head", children: [
                  /* @__PURE__ */ jsx("span", { className: "uipack-stepslider__panel-step", children: step.label }),
                  step.id === track.mark ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    " ",
                    /* @__PURE__ */ jsx("span", { className: "uipack-stepslider__panel-mark", id: `${stepId}-mark`, children: markLabel })
                  ] }) : null
                ] }),
                /* @__PURE__ */ jsxs("dl", { className: "uipack-stepslider__rows", id: `${stepId}-rows`, children: [
                  /* @__PURE__ */ jsxs("div", { className: "uipack-stepslider__row", children: [
                    /* @__PURE__ */ jsx("dt", { className: "uipack-stepslider__row-label", children: addsLabel }),
                    /* @__PURE__ */ jsx("dd", { className: "uipack-stepslider__row-text", children: step.adds })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "uipack-stepslider__row", children: [
                    /* @__PURE__ */ jsx("dt", { className: "uipack-stepslider__row-label", children: costsLabel }),
                    /* @__PURE__ */ jsx("dd", { className: "uipack-stepslider__row-text", children: step.costs })
                  ] })
                ] })
              ] }, step.id);
            }) })
          ] }, track.id);
        })
      ]
    }
  );
}
export {
  StepSlider
};
