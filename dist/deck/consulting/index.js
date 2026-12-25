// src/deck/consulting/index.ts
import {
  ConsultingSlide,
  Panel,
  Ref,
  SoWhat,
  Tracker
} from "./frame.js";
import {
  BarChart,
  Annotation,
  KpiTiles,
  LineChart,
  Matrix2x2,
  Sparkline,
  StackedBar,
  Waterfall,
  annotationGeometry
} from "./charts/index.js";
import { HarveyTable } from "./HarveyTable.js";
import {
  MIN_TEXT_PX,
  bandLayout,
  barPath,
  bubbleRadius,
  formatValue,
  formatter,
  harveyWedge,
  linearScale,
  niceTicks,
  spreadLabels,
  stackSegments,
  waterfallBars,
  wrapToWidth
} from "./scale.js";
export {
  Annotation,
  BarChart,
  ConsultingSlide,
  HarveyTable,
  KpiTiles,
  LineChart,
  MIN_TEXT_PX,
  Matrix2x2,
  Panel,
  Ref,
  SoWhat,
  Sparkline,
  StackedBar,
  Tracker,
  Waterfall,
  annotationGeometry,
  bandLayout,
  barPath,
  bubbleRadius,
  formatValue,
  formatter,
  harveyWedge,
  linearScale,
  niceTicks,
  spreadLabels,
  stackSegments,
  waterfallBars,
  wrapToWidth
};
