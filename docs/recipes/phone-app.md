# Build a phone app

How to build an app for the phone from web screens: React in a native shell such as Capacitor, or a site people open
from the home screen. Start from `node_modules/uipack/templates/phone.tsx`. The rules are in the
[mobile style guide](../system/mobile.md), and every part's props in [mobile parts](../mobile.md).

## Start with the moment

Write down where the person is when they open it, and the one thing they want to know: "Which plants need water?"
That answer is the home page. Then list what they do next, most often first. The first is the button at the bottom.
Everything else is a row or sits behind the menu.

## Steps

1. **Copy the template** ([the files of its look](#looks)) and look at it on an emulator, so you know that the shell works
   before your own pages are in it. `phone/sprig.ts` is what the app knows, and your own state takes its place: the sample
   saves nothing. The drawings are yours to replace too.
2. **Set the page up.** The viewport tag and the stylesheets are at the top of the template.
3. **Set the brand** with the [five inputs](../theming.md#inputs), then the few properties of
   [`.uipack-mobile`](../mobile.md#properties). An app that stays gets a `STYLE.md` from the
   [template](../specs/TEMPLATE.md), with `pages: [app]`. A prototype needs none.
4. **Name the pages** and give each its [kind](../system/layout/phone-app.md#page-kinds) and its address.
5. **Build one page whole,** with its empty, working and failed states, by day and night, at 320px and with text at 200%.
   Fix the pattern there before you repeat it.
6. **Then the others,** and [the check](../../skills/uipack-phone/SKILL.md#5-check), which a script does for the part that can be
   measured.

## Looks

One app in three looks. All of them need `phone/sprig.ts` (what the app knows), `phone/pieces.tsx` and `phone/pieces.css` (the form, the settings, the lines of a row). They differ in the page, the drawings and the CSS. Live: <https://ui.junxiong.dev/pages/phone>.

| Template | Look | Copy these too |
| --- | --- | --- |
| `phone` | Cards. White panels, a portrait for every plant. When all is watered, the top of the page fills with water | `phone.tsx`, `phone.css`, `phone/portraits.tsx` |
| `phone-sill` | Window sill. The plants stand together at the window, and one that is late hangs its leaves. When all is watered, the sun comes in | `phone-sill.tsx`, `phone-sill.css`, `phone/windowsill.tsx` |
| `phone-prints` | Blueprint. UiPack's own colours and square corners, with no brand set. Every plant is a print, and water develops it | `phone-prints.tsx`, `phone-prints.css`, `phone/prints.tsx` |

## The page setup

```html
<html lang="en" data-ui-theme="system">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
    <meta name="theme-color" content="white" />
  </head>
</html>
```

`MobileApp` keeps `theme-color` right. A choice of day, night or "same as phone" is one attribute: write `light`, `dark`
or `system` to `data-ui-theme`. `data-theme` knows only `light` and `dark`, so an app with three choices leaves it out.

```html
<!-- In <head>, before the stylesheets: the first frame is already right. -->
<script>
  document.documentElement.dataset.uiTheme = localStorage.getItem("theme") || "system";
</script>
```

```ts
const setTheme = (choice: "light" | "dark" | "system") => {
  localStorage.setItem("theme", choice);
  document.documentElement.dataset.uiTheme = choice;
};
```

## Back

The address is the state: [`usePages`](../mobile.md#pages) reads it, keeps each page's scroll position, and goes back.

**Android.** The button and the edge swipe need a few lines of native code, since the shell does not know about sheets:

```tsx
declare global {
  interface Window { phoneBack?: () => boolean }
}

// In the root component. The shell calls it first, and leaves the app when it says false.
const page = usePages();
useEffect(() => {
  window.phoneBack = () => {
    if (closeSheet()) return true;
    if (page.at === "") return false;
    page.back();
    return true;
  };
});
```

```java
// MainActivity, in onCreate
getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
  @Override public void handleOnBackPressed() {
    getBridge().getWebView().evaluateJavascript("window.phoneBack ? window.phoneBack() : false",
      done -> { if (!"true".equals(done)) moveTaskToBack(true); });
  }
});
```

**iOS.** The edge swipe is off in a web view until you set `webView.allowsBackForwardNavigationGestures = true` in the
view controller. It goes back in the same history, so a page change must also close its sheet, as the template does. UiPack has
not been tried with it on a device.

## Older phones

Vite 8 and Next.js need nothing. With Vite 6 or 7 add `lightningcss` to the project and this to `vite.config.ts`, or the app has no
colours before Android WebView 123:

```ts
export default defineConfig({
  css: { transformer: "lightningcss", lightningcss: { targets: { chrome: 119 << 16, safari: 17 << 16 } } },
  build: { cssMinify: "lightningcss", cssTarget: ["chrome119", "safari17"] },
});
```

Check it: the built CSS has no `light-dark(` left in it (`grep -c "light-dark(" dist/assets/*.css` says 0). An old engine to look in:
the Docker image `mcr.microsoft.com/playwright:v1.39.0-jammy` has Chromium 119.

## The phone's bars

From WebView 140 on, and on iOS, `viewport-fit=cover` is enough. On older Android the shell pads the page, and the
strips show what lies behind it. Paint them from `onGround`:

```tsx
<MobileApp onGround={({ top, bottom }) => shell.bars({ top, bottom })}>
```

```kotlin
// In your plugin. The two halves lie behind the padded WebView, and are covered where it reaches the edges.
private var ground: Pair<Int, Int>? = null

@PluginMethod
fun bars(call: PluginCall) {
  ground = Color.parseColor(call.getString("top")!!) to Color.parseColor(call.getString("bottom")!!)
  activity.runOnUiThread { paintBars(); call.resolve() }
}

// Capacitor paints the window in the theme's colour again when the phone turns or changes to night.
override fun handleOnConfigurationChanged(newConfig: Configuration) {
  super.handleOnConfigurationChanged(newConfig)
  activity.window.decorView.postDelayed({ paintBars() }, 50)
}

private fun paintBars() {
  val (top, bottom) = ground ?: return
  val view = activity.window.decorView
  // A new background resets the padding that keeps the page clear of the bars, so it is put back.
  val (l, t, r, b) = listOf(view.paddingLeft, view.paddingTop, view.paddingRight, view.paddingBottom)
  view.background = Halves(top, bottom)
  view.setPadding(l, t, r, b)
  // Dark icons on a light ground, and the reverse.
  WindowCompat.getInsetsController(activity.window, view).apply {
    isAppearanceLightStatusBars = Color.luminance(top) > 0.18f
    isAppearanceLightNavigationBars = Color.luminance(bottom) > 0.18f
  }
  view.requestApplyInsets()
}

private class Halves(private val top: Int, private val bottom: Int) : Drawable() {
  private val paint = Paint()
  override fun draw(canvas: Canvas) {
    val middle = bounds.exactCenterY()
    canvas.drawRect(0f, 0f, bounds.right.toFloat(), middle, paint.apply { color = top })
    canvas.drawRect(0f, middle, bounds.right.toFloat(), bounds.bottom.toFloat(), paint.apply { color = bottom })
  }
  override fun setAlpha(alpha: Int) {}
  override fun setColorFilter(filter: ColorFilter?) {}
  @Deprecated("Deprecated in Java") override fun getOpacity() = PixelFormat.OPAQUE
}
```

The colours arrive as `#rrggbb`. Set the window colour in `res/values/colors.xml` and `res/values-night` to the page's
ground too: it shows before the first page does. Leave `SystemBars.setStyle` alone then: it paints the window in the
theme's colour, and takes the padding away.

## What stays yours

Pictures, charts of your own subject, a score, a map: whatever makes the app itself. Build it from
[roles](../theming.md#roles), and keep the frame, the rows and the sheets from the parts. A part you miss goes in your
project first ([component first](../component-first.md)).
