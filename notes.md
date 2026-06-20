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
