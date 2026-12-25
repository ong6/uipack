// src/deck/storyline/ghost.ts
import { SLIDE_ROLES } from "./roles.js";
import { headlineOf } from "./heuristics.js";
function storylineOf(slides) {
  return slides.map((slide, i) => {
    const entry = {
      number: i + 1,
      id: slide.id,
      title: headlineOf(slide),
      appendix: slide.role === "appendix"
    };
    if (slide.role) {
      entry.role = slide.role;
      entry.roleLabel = SLIDE_ROLES[slide.role].label;
    }
    return entry;
  });
}
function formatStoryline(slides) {
  return storylineOf(slides).map((e) => `${e.number}. ${e.roleLabel ? `[${e.roleLabel}] ` : ""}${e.title || "(untitled)"}`).join("\n");
}
export {
  formatStoryline,
  storylineOf
};
