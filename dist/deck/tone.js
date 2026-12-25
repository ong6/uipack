// src/deck/tone.ts
var toneOf = (slide) => slide.tone ?? (slide.invert ? "ink" : "paper");
export {
  toneOf
};
