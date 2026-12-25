// src/objects/mount.ts
import { REDUCED_MOTION_QUERY } from "../env.js";
var REST_START_MS = 5400;
var DESKTOP_FRAME_MS = 1e3 / 60;
var MOBILE_FRAME_MS = 1e3 / 30;
var PHONE_QUERY = "(max-width: 767px)";
var FRAME_SLACK_MS = 2;
function paceFrame(last, time, interval) {
  if (!interval) return time;
  const since = time - last;
  if (since < interval - FRAME_SLACK_MS) return null;
  return since < 2 * interval ? last + interval : time;
}
var buildQueue = [];
var building = false;
function nextBuild() {
  if (building || !buildQueue.length) return;
  const index = Math.max(
    0,
    buildQueue.findIndex((entry2) => entry2.flags.active)
  );
  const [entry] = buildQueue.splice(index, 1);
  building = true;
  entry.start();
}
function buildTurn(flags) {
  let entry;
  let started = false;
  let released = false;
  const ready = new Promise((resolve) => {
    entry = {
      flags,
      start: () => {
        started = true;
        resolve();
      }
    };
    buildQueue.push(entry);
  });
  queueMicrotask(nextBuild);
  return {
    ready,
    release: () => {
      if (released) return;
      released = true;
      const index = entry ? buildQueue.indexOf(entry) : -1;
      if (index >= 0) buildQueue.splice(index, 1);
      if (!started) return;
      building = false;
      if (typeof requestIdleCallback === "function") requestIdleCallback(nextBuild, { timeout: 500 });
      else setTimeout(nextBuild, 100);
    }
  };
}
function mountObjectScene(canvas, options) {
  const { kind, subject: site, flags, host, onReady, onCompleted, onReplayed, onReducedMotion } = options;
  const startedAt = performance.now();
  let disposed = false;
  let contextLost = false;
  let frame = null;
  let renderer;
  let scene;
  let freeScene;
  let resizeObserver;
  let viewportObserver;
  let themeObserver;
  let unwatchScheme;
  let recolorFrame = null;
  let inViewport = true;
  const reducedQuery = typeof window.matchMedia === "function" ? window.matchMedia(REDUCED_MOTION_QUERY) : null;
  const schemeQuery = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const loaded = {};
  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  };
  const fallback = () => {
    canvas.dataset.renderer = "fallback";
    onReady(false);
  };
  const handleContextLost = (event) => {
    event.preventDefault();
    contextLost = true;
    stop();
    fallback();
  };
  canvas.addEventListener("webglcontextlost", handleContextLost);
  const turn = buildTurn(flags);
  Promise.all([import("three"), import("./scenes.js"), import("./look.js"), import("./ink.js"), turn.ready]).then(async ([THREE, { createObject, disposeObject }, look, ink]) => {
    if (disposed) return;
    freeScene = disposeObject;
    const build = () => {
      try {
        return createObject(site ? site.build : kind, THREE);
      } catch (error) {
        if (site) console.error(`uipack ObjectScene: the subject "${site.id}" failed to build`, error);
        throw error;
      }
    };
    const object = build();
    if (site) canvas.dataset.subject = "site";
    if (!object) {
      canvas.dataset.subject = "none";
      fallback();
      return;
    }
    if (disposed || contextLost) {
      disposeObject(object);
      return;
    }
    const restTime = object.userData.restTime ?? REST_START_MS;
    const { framing, camera: lens, contactShadow } = look.resolveLook(object.userData.look);
    if (contactShadow) {
      object.userData.animate?.(restTime);
      look.addContactShadow(object, contactShadow);
    }
    const root = host();
    const showColors = (colors2) => {
      canvas.dataset.colors = [colors2.paper, colors2.ink, colors2.accent].map((c) => `#${c.toString(16).padStart(6, "0")}`).join(" ");
      return colors2;
    };
    let colors = root ? showColors(ink.readInkColors(root)) : void 0;
    const drawing = ink.inkify(object, colors);
    canvas.dataset.source = object.userData.source ?? "procedural";
    canvas.dataset.artDirection = "ink";
    const phone = window.matchMedia(PHONE_QUERY).matches;
    const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "default" });
    renderer = gl;
    gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    gl.outputColorSpace = THREE.SRGBColorSpace;
    const world = new THREE.Scene();
    scene = world;
    world.add(object);
    if (contextLost) return;
    const camera = lens.projection === "perspective" ? new THREE.PerspectiveCamera(lens.fov, 1, 0.1, 100) : new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 100);
    const rotation = look.cameraRotation(lens);
    const subject = framing ? look.measureSubject(object, rotation, look.framingTimes(object, framing, restTime)) : null;
    object.userData.animate?.(0);
    const loopDuration = object.userData.loopDuration;
    canvas.dataset.playback = loopDuration ? "loop" : "once";
    let frames = 0;
    let elapsed = 0;
    let lastTickAt;
    let lastPaintAt = -Infinity;
    let restPainted = false;
    const frameInterval = phone ? MOBILE_FRAME_MS : DESKTOP_FRAME_MS;
    const paint = (sceneTime) => {
      object.userData.animate?.(sceneTime);
      gl.render(world, camera);
      canvas.dataset.drawCalls = String(gl.info.render.calls);
      canvas.dataset.triangles = String(gl.info.render.triangles);
      frames += 1;
      canvas.dataset.frames = String(frames);
      restPainted = flags.reduced;
      const phase = flags.reduced ? "rest" : object.userData.phase ?? "play";
      canvas.dataset.phase = phase;
      canvas.dataset.pose = Number(object.userData.pose ?? 0).toFixed(3);
      const stage = host();
      if (stage) stage.dataset.phase = phase;
    };
    const render = (time = 0) => {
      frame = null;
      if (disposed || contextLost) return;
      if (!flags.reduced && reducedQuery?.matches) {
        flags.reduced = true;
        onReducedMotion?.();
      }
      if (document.hidden || !inViewport) {
        lastTickAt = void 0;
        return;
      }
      if (lastTickAt !== void 0) elapsed += Math.min(time - lastTickAt, 50);
      lastTickAt = time;
      const completing = !loopDuration && !flags.reduced && elapsed >= REST_START_MS && !flags.completed;
      const paced = completing ? time : paceFrame(lastPaintAt, time, frameInterval);
      if (paced !== null) {
        lastPaintAt = paced;
        paint(flags.reduced ? restTime : completing ? REST_START_MS : elapsed);
      }
      if (completing) {
        flags.completed = true;
        onCompleted();
      }
      if (flags.active && !flags.paused && !flags.reduced && !flags.completed) {
        frame = requestAnimationFrame(render);
      }
    };
    const controls = {};
    controls.settle = () => {
      if (!restPainted) paint(restTime);
    };
    controls.draw = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(render);
    };
    controls.resume = () => {
      lastTickAt = void 0;
      loaded.draw?.();
    };
    controls.replay = () => {
      elapsed = 0;
      lastTickAt = void 0;
      lastPaintAt = -Infinity;
      flags.completed = false;
      flags.paused = false;
      onReplayed();
      loaded.draw?.();
    };
    controls.recolor = () => {
      const stage = host();
      if (!stage || disposed || contextLost) return;
      const next = ink.readInkColors(stage);
      const was = colors;
      if (was && Object.keys(next).every((role) => next[role] === was[role])) return;
      colors = showColors(next);
      drawing.setColors(next);
      if (!frame && frames > 0) gl.render(world, camera);
    };
    const frameCamera = () => {
      const width = canvas.clientWidth || 1;
      const height = canvas.clientHeight || 1;
      gl.setSize(width, height, false);
      drawing.setSize(width, height);
      const aspect = width / height;
      const fit = framing && subject ? look.fitCamera(camera, subject, aspect, framing, rotation) : null;
      if (fit) canvas.dataset.fill = fit.fillHeight.toFixed(2);
      else if (camera instanceof THREE.OrthographicCamera) {
        const halfHeight = Math.max(2.2, 2.65 / aspect);
        Object.assign(camera, { left: -halfHeight * aspect, right: halfHeight * aspect, top: halfHeight, bottom: -halfHeight });
        camera.position.set(0, 0, 10);
      } else {
        camera.aspect = aspect;
        camera.position.set(0, 0, 10);
      }
      camera.zoom = flags.zoom;
      camera.updateProjectionMatrix();
    };
    const resize = () => {
      frameCamera();
      gl.render(world, camera);
    };
    frameCamera();
    await gl.compileAsync(world, camera);
    if (disposed || contextLost) return;
    Object.assign(loaded, controls, { resize });
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    viewportObserver = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      if (!inViewport) {
        stop();
        lastTickAt = void 0;
      } else if (flags.active && !flags.paused && !flags.completed && !flags.reduced) {
        loaded.resume?.();
      }
    });
    viewportObserver.observe(canvas);
    const requestRecolor = () => {
      if (recolorFrame === null)
        recolorFrame = requestAnimationFrame(() => {
          recolorFrame = null;
          loaded.recolor?.();
        });
    };
    themeObserver = new MutationObserver(requestRecolor);
    const hosts = ["class", "data-theme", "data-ui-theme", "data-ui-style"];
    const styled = /* @__PURE__ */ new Set([document.documentElement, document.body, root]);
    for (let el = root; el; el = el.parentElement)
      if (!styled.has(el)) themeObserver.observe(el, { attributeFilter: hosts });
    for (const el of styled) if (el) themeObserver.observe(el, { attributeFilter: [...hosts, "style"] });
    controls.recolor?.();
    schemeQuery?.addEventListener?.("change", requestRecolor);
    unwatchScheme = () => schemeQuery?.removeEventListener?.("change", requestRecolor);
    resize();
    canvas.dataset.programs = String(gl.info.programs?.length ?? 0);
    canvas.dataset.firstPaintMs = String(Math.round(performance.now() - startedAt));
    canvas.dataset.renderer = "webgl";
    onReady(true);
    if (flags.reduced) render();
    else if (flags.active) loaded.draw?.();
  }).catch(() => {
    if (!disposed) fallback();
  }).finally(turn.release);
  const visibility = () => {
    if (!document.hidden && !flags.paused && !flags.completed && !flags.reduced) loaded.resume?.();
  };
  document.addEventListener("visibilitychange", visibility);
  return {
    draw: () => loaded.draw?.(),
    resume: () => loaded.resume?.(),
    replay: () => loaded.replay?.(),
    settle: () => loaded.settle?.(),
    resize: () => loaded.resize?.(),
    recolor: () => loaded.recolor?.(),
    stop,
    dispose: () => {
      document.removeEventListener("visibilitychange", visibility);
      disposed = true;
      turn.release();
      for (const name of Object.keys(loaded)) delete loaded[name];
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      stop();
      if (recolorFrame !== null) cancelAnimationFrame(recolorFrame);
      resizeObserver?.disconnect();
      viewportObserver?.disconnect();
      themeObserver?.disconnect();
      unwatchScheme?.();
      if (scene && freeScene) freeScene(scene);
      renderer?.dispose();
      renderer?.forceContextLoss();
    }
  };
}
export {
  mountObjectScene,
  paceFrame
};
