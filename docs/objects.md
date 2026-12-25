# 3D object scenes

The reference for `uipack/objects`: the lazy 3D scenes, their props, playback and fallbacks, the one
style they are drawn in (ink line art), the render budgets, and how to add a subject. How the
renderer works and the role contract a model follows are in [`src/objects/LOOK.md`](../src/objects/LOOK.md);
the look as a site picks it is [3D looks](components/3d.md).

```tsx
import { ObjectScene, objectScenes } from "uipack/objects";
import "uipack/objects.css";

<div style={{ height: 420 }}>
  <ObjectScene kind="travel" label="Travel" active />
</div>;
```

```uipack-demo object-subjects wide
Every 3D subject in the one style, ink line art, on the page: each held on its first frame, the chosen one playing.
```

## The one style

Every scene is one clean physical object per subject, floating on the page, drawn as a line
drawing: unlit faces in the page's paper tone, a constant 2px ink silhouette round every part, 1px
crease lines on hard edges, and one accent part per subject. In dark mode the lines are light and
three quarters as wide, since light lines read heavier on a dark ground, and the faces take the page's raised surface. There are no lights, environment maps, shadow maps,
transmission, clearcoat or post-processing; a faint ink ellipse grounds a part where it meets the
table. The owner chose it on 2026-11-15 from five prototype treatments of the Studio subjects ("lets
do the ink line art… lock in one for our main design"), and it is the 3D style for anything 3D.

**Colours come from the page.** A scene reads four variables on its stage, at mount and again whenever
the theme changes:

| Variable | Paints | Default |
| --- | --- | --- |
| `--object-paper` | The faces on a light page | `--ui-surface` on the styled stage, `--ui-paper` on `surface="page"` |
| `--object-face` | The faces on a dark page | `--ui-surface-raised` |
| `--object-ink` | The lines | `--ui-ink` |
| `--object-accent` | The one accent part | `--ui-accent` |

A site that sets its roles gets its own colours with no prop. A site that keeps its colours elsewhere points the
variables at them:

```css
.uipack-object,
:root .uipack-object[data-theme] {
  --object-paper: var(--site-page-bg);
  --object-face: var(--site-raised-bg);
  --object-ink: var(--site-page-text);
  --object-accent: var(--site-brand-solid);
}
```

Whether the scene is dark is read from the colours (paper darker than ink), so a theme change never
rebuilds the scene: its uniforms change and it repaints the same frame.

## Subjects

Seven kinds: `ai`, `contact`, `tennis`, `trading`, `server`, `travel`, `reading`. `objectScenes`
lists their titles and descriptions as plain data (no Three.js).

| Kind | Subject | Motion | Accent |
| --- | --- | --- | --- |
| `contact` | Three source cards (an envelope, a speech bubble, a globe) route signals into one inbox tray | Plays once for 5.4 s, then offers Replay | The signals in flight and the inbox's status ring |
| `tennis` | A racket resting on its butt and on a ball can, a ball bouncing on its strings, a second ball rolled out of the can | 6 s loop | The can's sleeve |
| `trading` | A market abacus: per bar a wick sleeve and a bead slide on a rod; rising beads hollow (paper), falling ones toned (shade) | 30.7 s loop, the market scrolls continuously and every bead glides | The newest bar's bead |
| `server` | An inference rack hot-swapping its compute sled, fans spinning down and up, drive and link lights blinking | 8 s loop | The compute sled's face plate |
| `travel` | A folded atlas that opens into a tent, takes a route and folds shut; its print redrawn as ink line work | 10 s loop | The route and the travelling pin |
| `ai`, `reading` | Being built ([LOOK.md, the seam](../src/objects/LOOK.md#adding-a-subject)) | — | — |

Until `ai` and `reading` have their subjects, they show their labelled 2D drawing and open no WebGL
context. Every looping subject turns a few degrees on a hidden turntable over its loop. Every part is
built in code; there is no model file, texture download or font dependency.

## Props and playback

| Prop | Default | Does |
| --- | --- | --- |
| `kind` | — | The built-in subject. Pass `kind` or `subject`. |
| `subject` | — | A subject the site builds itself ([a site's own subject](#a-sites-own-subject)); it takes precedence over `kind`. |
| `label` | — | The accessible name; the fallback drawing is "`label` illustration". |
| `placeholder` | `"drawing"` | What stands in where the scene has not painted. `"drawing"`: the still 2D line drawing, which the scene fades in over; a tile that never mounts a scene (`active={false}` with no `preload`) keeps it. `"none"`: nothing until the scene paints. Either way the drawing shows when the scene cannot be drawn (no WebGL, a lost context, scripting off). |
| `active` | `true` | Plays. `false` holds no WebGL renderer and loads no Three.js, and shows the labelled drawing. |
| `preload` | `false` | Builds the scene and paints its first frame while not `active`, and keeps it when `active` goes false. |
| `theme` | follows the page | Holds the stage in `"light"` or `"dark"`; a change recolours in place. |
| `controls` | `"full"` | `"playback"` keeps Pause/Resume/Replay and drops Open canvas, for compact embeds. |
| `surface` | `"styled"` | `"page"` makes the stage transparent: the page shows behind the drawing and the faces take `--ui-paper`. |

A page with several scenes sets `preload` on the ones near the viewport, so each is ready before the
reader reaches it and plays at once. Hold at most the scenes before and after the playing one: each
holds a WebGL context, and under software WebGL a fourth live context cost the two oldest theirs.
Scenes build one at a time, the playing one first, with an idle moment between builds; shaders
compile before the first paint and off the main thread where the browser allows (`compileAsync`),
so mounting a scene does not stall scrolling.

Pause/Resume preserve time. Hidden tabs and scenes scrolled off screen stop painting and resume
where they were. Painting is capped at 60 frames a second on a desktop (a 120 Hz display paints
every other frame) and 30 on a phone-width stage. Reduced motion draws each subject's authored rest
pose and hides the motion control. Context loss and renderer-load errors keep the fallback drawing.
Geometry, materials, textures, observers and animation frames are disposed on unmount.

Open canvas reuses the shared accessible dialog, with bounded zoom, Escape and focus return;
entering or leaving it remounts the player. The camera fits each subject's measured bounds (over its
whole loop) to the same share of the frame at every width. The SVG fallback keeps every mark inside
its frame and puts words (the trading chart's "DEMO / USD · SIMULATED") in 12px HTML beneath the
drawing. The chrome stays quiet: Open canvas and Pause are 44px ghost icon buttons in one top-right
cluster, names in visually hidden text.

The canvas reports what it drew for tests and reviews: `data-renderer` (`webgl` or `fallback`),
`data-art-direction="ink"`, `data-colors` (the paper, ink and accent it resolved), `data-phase`,
`data-pose`, `data-frames`, `data-draw-calls`, `data-triangles`, `data-programs` and
`data-first-paint-ms`.

## Browsing

`ObjectGallery` is the object library beside one live preview: pass `kind`, `theme` and
`onChange(kind)`; the consumer owns the chosen kind and its URL. The gallery at `ui.junxiong.dev/gallery` shows every subject in the demo above and one at a time.

## Budgets

These run as small cards, in slides, on phones and on CI's software WebGL (Mesa llvmpipe).
Every subject stays under 100 draw calls, 100,000 triangles and 10 shader programs at rest, in both themes at
390 and 1440, and the heaviest (server) paints at least 15 times a second at 390.

Measured on an Apple Silicon laptop (Chrome, ANGLE Metal) at 573 × 558 with a cold shader cache, against the
photographic Studio the style replaced:

| Subject | Cold first paint | Programs | Draw calls | Triangles | Photographic Studio (paint, programs, draws) |
| --- | --- | --- | --- | --- | --- |
| `contact` | 76 ms | 5 | 27 | 6,280 | 229 ms, 3, 24 |
| `tennis` | 88 ms | 4 | 30 | 15,826 | 570 ms, 18, 48 |
| `trading` | 85 ms | 8 | 18 | 7,850 | 457 ms, 16, 29 |
| `server` | 95 ms | 8 | 29 | 35,930 | 537 ms, 19, 121 |
| `travel` | 126 ms | 7 | 40 | 14,616 | 448 ms, 13, 61 |

Cold is the median of three loads with every shader made unique (so no cache serves it), from
building the subject to the first frame read back; the Studio column was measured the same way
(2026-11-15), without its environment and shadow-map programs, so it is under-counted. Triangles
include the silhouette pass, which draws each part's geometry a second time.

## A site's own subject

For a subject uipack does not have, a site passes `subject` instead of `kind`: an `id`, a `build`
function and, optionally, a `drawing`: SVG children in the same 360 × 214 frame, shown until the scene paints and
whenever it can't. Its lines take the ink colour; give a faint line `className="soft"` and the one accent part
`className="accent"`. The builder stays in the site; when a second site needs the subject, it moves into uipack as a kind
(decided 2026-11-19).

```tsx
import { ObjectScene, type ObjectSceneSubject } from "uipack/objects";

const coffee: ObjectSceneSubject = {
  id: "coffee",
  build: ({ THREE }) => {
    const root = new THREE.Group();
    const paper = new THREE.MeshBasicMaterial();
    paper.userData.inkRole = "paper";
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.64, 1.45, 48), paper);
    mug.position.y = -0.275; // standing on the shared tabletop, y = -1
    root.add(mug); // …the saucer, the handle, one accent part
    root.userData.loopDuration = 6000;
    root.userData.animate = (ms: number) => {
      mug.rotation.y = Math.sin((ms / 6000) * Math.PI * 2) * 0.12;
    };
    return root;
  },
  drawing: (
    <>
      <path d="M128 70h88l-6 98h-76z" />
      <path className="accent" d="M116 176h112" />
    </>
  ),
};

<ObjectScene subject={coffee} label="Coffee" />;
```

```uipack-demo object-site-subject
A subject built outside uipack, which imports no three, drawn and played by ObjectScene.
```

- **The site owns no renderer.** `build` is handed the Three.js module uipack loaded (`{ THREE }`),
  so the site imports no `three` (not even its types) and draws no canvas: a builder uses core
  Three.js only, never `three/addons`.
- **Same contract as a built-in subject.** The group follows the [role contract and recipe in
  LOOK.md](../src/objects/LOOK.md#adding-a-subject): every mesh tagged with `userData.inkRole`, one
  accent part, sitting on `y = -1`, motion in `userData.animate(ms)` with `loopDuration` (or a
  play-once subject), `restTime` for reduced motion, `look` for the lens. It is drawn in ink line art
  in the page's colours like every subject; there is no other look.
- **Same lifecycle.** `active`, `preload`, the one-at-a-time build queue, the off-screen and
  hidden-tab pause, reduced motion, recolouring on a theme change, the labelled fallback on context
  loss or no WebGL, and disposal on unmount all work as for a `kind`. Without `drawing` the label stands
  alone.
- **Identity is the `id`.** The builder is read when the scene builds, so a new `subject` object or
  an inline `build` on every render never rebuilds the scene; a new `id` does. The stage's
  `data-kind` is the `id` and the canvas reports `data-subject="site"`.
- **A builder that throws** logs `uipack ObjectScene: the subject "<id>" failed to build` and keeps
  the fallback drawing.
- **Types.** uipack's types never import `three`: `build` is typed loosely (`kit.THREE` is `any`, it
  returns `object`), so a TypeScript site without `@types/three` passes with `skipLibCheck: false`
  whether it uses `kind` or `subject`. A site with `@types/three` that may import three's types
  types its own builder, with no change on uipack's side:

  ```ts
  import type * as Three from "three";
  import type { ObjectSceneSubject } from "uipack/objects";

  // Annotate the kit: THREE is the full three namespace, and the builder must return a Group.
  const build = ({ THREE }: { THREE: typeof Three }): Three.Group => new THREE.Group();
  const coffee: ObjectSceneSubject = { id: "coffee", build };
  // Or cast inside an inline builder: build: (kit) => { const THREE = kit.THREE as typeof Three; … }
  ```

  A site under a no-local-renderer check that also bans type imports from `three` (junxiong.dev's
  does) keeps `THREE` as `any` in those files.

## Adding a subject

The recipe, the role contract and the seam for the next two subjects are in
[`src/objects/LOOK.md`](../src/objects/LOOK.md#adding-a-subject). In short: a builder in its own
file returns a `THREE.Group` whose meshes carry `userData.inkRole`, with its motion in
`userData.animate`, and one line in the registry (`src/objects/scenes.ts`) plugs it in.
