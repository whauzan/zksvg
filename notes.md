# AI Usage Notes

A running log of how AI was used building zkSVG — where it helped, and where it
got something wrong that I caught.

---

## Where AI helped

- **Scaffolding & boilerplate.** Vite + React + TS + Tailwind v4 setup, the
  dropzone component (drag/drop + click-to-browse wiring), and the parse-result
  rendering. Fast, low-risk, reviewed before keeping.
- **Pipeline plumbing.** Discriminated-union result types, the DOMParser flow,
  attribute-walking utilities. AI got these ~80% right; I reviewed each line.

---

## Where AI got it wrong (and I caught it)

### 1. Blanket `<defs>` stripping would have broken referenced gradients

The project brief literally says "strip out `<defs>` wrappers." The naive
implementation — `querySelectorAll("defs").forEach(d => d.remove())` — deletes
gradients, clipPaths, and masks that the icon actually references via
`url(#id)`, silently breaking the artwork (a gradient-filled shape renders
empty/black).

**Fix:** `pruneUnreferencedDefs` collects every referenced id first
(`url(#id)`, `href="#id"`), then removes only def children whose id is never
referenced; a `<defs>` left empty is removed entirely.

### 2. currentColor remap: flattened multicolor icons and missed stroke-only icons

Asked AI for a function to convert hardcoded colors to `currentColor` so icons
become CSS-themeable. First version walked every element and replaced any
`fill="#..."` with `fill="currentColor"`. Two mirror-image bugs:

**Bug 1 — flattened multicolor icons.** On a USDC coin (blue fill #2775CA,
white "$" stroke, dark-blue ring stroke), it converted the blue fill to
currentColor but left both strokes hardcoded, a half-converted icon. Rendered
with any text color, the body would change while the strokes stayed fixed:
broken artwork. A multicolor icon shouldn't be made themeable at all.

**Bug 2 — only looked at `fill`, ignored `stroke`.** On fire.svg (colored
only via stroke="#9191A4"), the function changed nothing, because the color
lived on stroke. A clearly monochrome icon got no themeability.

Both bugs share one root cause: it equated "color" with the `fill` attribute
instead of reasoning about the icon's colors across both fill and stroke.

**Fix:** classify first, then act. Collect distinct meaningful colors across
BOTH fill and stroke (ignoring none/transparent/currentColor). Only remap when
effectively monochrome; leave multicolor untouched. Show per-icon as a
"themeable" vs "preserved" badge.
