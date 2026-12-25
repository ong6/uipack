// src/deck/starter.tsx
import { Slide } from "./parts.js";
import { SLIDE_ROLES, getStorylineTemplate, templateOutline } from "./storyline.js";
import { jsx, jsxs } from "react/jsx-runtime";
function starterDeck(template, { footer } = {}) {
  const t = getStorylineTemplate(template);
  return templateOutline(t).map((s, i) => {
    const beat = t.beats[i];
    return {
      id: s.id,
      title: s.title,
      headline: s.title,
      role: beat.role,
      points: beat.points,
      render: () => /* @__PURE__ */ jsxs(Slide, { footer: footer ?? t.name, layout: "points", children: [
        /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: s.title }),
        /* @__PURE__ */ jsx("ul", { className: "uipack-deck-points", children: beat.points.map((p) => /* @__PURE__ */ jsx("li", { children: p }, p)) }),
        /* @__PURE__ */ jsxs("p", { className: "uipack-deck-body uipack-deck-starter-note", children: [
          SLIDE_ROLES[beat.role].label,
          " \xB7 draft. Title: ",
          beat.titlePattern,
          ". ",
          beat.guidance
        ] })
      ] })
    };
  });
}
export {
  starterDeck
};
