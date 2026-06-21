# zkSVG — SVG Icon Cleanroom & Sprite Bundler

Drop a batch of messy SVGs, get one clean, themeable sprite, entirely in the browser. Zero install, zero upload.

**Live:** https://zksvg.whauzan.dev · **Stack:** Vite + React + TypeScript + Tailwind CSS v4 + Biome

---

## What it is

A single-page developer utility that sanitizes raw SVG icons (the kind Figma exports, packed with editor bloat, hardcoded sizes, and baked-in colors) and compiles them into one production-ready `<symbol>` sprite. Monochrome icons are made CSS-themeable via `currentColor`; multicolor icons are preserved as-is. Everything runs client-side, no files ever leave the browser.

## How to run it

```bash
pnpm install
pnpm dev      # http://localhost:5173
pnpm build    # production build to dist/
```

Or just open the live URL and click **Load sample icons**.

## Who it's for, and the one job

Frontend and Fullstack engineers. The one job: **turn a pile of messy exported SVGs into a single themeable sprite, instantly, without a build step.**

## Why this problem and how I know it's worth solving

When my current company went through a recent rebrand, I had to replace a large batch of icons across the product. The workflow was tedious in a specific way: export each icon from Figma individually, then hand-edit every file to make its color customizable. The most frustrating case was icons the designer shipped in several variants, primary, secondary, and so on, where the *only* difference between variants was the color. I was exporting and maintaining multiple near-identical files for what should have been a single icon recolored by CSS. zkSVG is the tool I wish I'd had: clean the export, make it themeable once, and reuse the same icon in any color.

## What's already out there, and why I built this anyway

- **SVGOMG** optimizes one file at a time and doesn't build sprites.
- **CLI spriters** (svg-sprite, svgo) need project install, config, and a Node setup.
- **Icon-component libraries** require adopting their ecosystem.

The gap: a **batch + sprite + zero-install + private (in-browser)** tool. zkSVG processes a whole drop in memory, makes monochrome icons themeable automatically, and hands back a sprite plus copy-paste usage code, no account, no upload, no config.

## In scope / out of scope

**In:** batch ingestion, sanitization (strip dimensions, editor bloat, and unsafe content), monochrome-aware `currentColor` mapping, sprite compilation, live preview with light/dark toggle, per-icon size + themeable/preserved status, sprite download, copy-paste usage code, bundled samples.

**Out (deliberately):**
- **Path/geometry repair** — broken vectors stay broken; out of the tool's lane.
- **Framework component output** (React/Vue) — emits raw, framework-agnostic sprite markup; a usage example is documented below instead.
- **Remote storage / processing** — client-only is a feature (privacy), not a limitation.

## Assumptions & known limitations

- **Monochrome = themeable intent.** An icon with ≤1 meaningful flat color (across fill and stroke) is remapped to `currentColor`; multicolor icons are left untouched. This is a heuristic, not a guarantee of designer intent.
- **Default viewBox `0 0 24 24`** when an icon has none and no usable width/height.
- **Gradient/`<defs>` preview limitation.** Icons that paint via `url(#id)` (e.g. gradients) emit as valid symbols but don't render in the live preview — `url()` references don't resolve across the SVG `<use>`/`<symbol>` boundary, a known browser limitation. The preview flags these rather than showing a blank. Full support would require hoisting and de-duplicating defs to the sprite root (future work).
- **Preview color treatment** is a display aid; exported themeable icons use `currentColor` and take a single CSS `color` by default.
- **Duplicate ids:** two files normalizing to the same id collide; only the first resolves via `<use>`. Currently unhandled.

## Using the output in your project

Download `sprite.svg`, drop it in your `public/` folder, then inline it once and reference icons by id. Inlining (rather than `<use href="/sprite.svg#id">`) keeps the symbols in the same document so `currentColor` theming works reliably.

```tsx
// SpriteProvider.tsx — inject the sprite once at app root
import { useEffect, useState } from "react"

export function SpriteProvider() {
  const [markup, setMarkup] = useState("")
  useEffect(() => {
    fetch("/sprite.svg").then((r) => r.text()).then(setMarkup).catch(() => {})
  }, [])
  if (!markup) return null
  // The sprite is your own trusted build artifact, so inlining it is safe.
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}
```

```tsx
// Icon.tsx — a small reusable wrapper
type IconProps = { name: string; size?: number; className?: string; title?: string }

export function Icon({ name, size = 24, className, title }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <use href={`#icon-${name}`} />
    </svg>
  )
}

// usage — themeable icons follow CSS color:
// <Icon name="fire" className="text-violet-600" />
```

## How I used AI

**Where it helped:** scaffolding (Vite/Tailwind/Biome setup, dropzone wiring), boilerplate components, and well-defined utilities (slug normalization, sprite assembly). Reviewed each before keeping.

**Where it got something wrong that I caught:** I asked AI for a function to map hardcoded colors to `currentColor` for theming. Its first version replaced every `fill` globally and only looked at `fill`, not `stroke`, two mirror bugs. It **flattened multicolor icons** (a USDC coin's blue fill became `currentColor` while its strokes stayed fixed, broken artwork) and **missed stroke-only monochrome icons** (a flame colored via `stroke` got no theming at all). The root cause was equating "color" with the `fill` attribute. Fix: classify the whole icon first, count distinct meaningful colors across both fill and stroke, and remap only when it's effectively monochrome.

(Earlier, AI also followed the brief's "strip `<defs>`" literally; blanket-stripping deletes referenced gradients and breaks icons, so I prune only *unreferenced* defs.)

Full development log: [`notes.md`](./notes.md).

## How I'd know it's working

The honest signal: **would a frontend dev reach for this over their current workflow** (manual editing, SVGOMG, or a CLI spriter) for a quick batch? Concretely, drop N messy icons, get a smaller sprite where monochrome icons recolor with one CSS property and multicolor icons stay intact, with no setup.

## Three questions I'd ask a real user

1. When you bundle icons today, do you actually use a sprite, or individual files / an icon-component library? (Decides whether single-file and zip export are core or peripheral.)
2. For a multicolor icon, do you ever *want* it themeable anyway, or is preserving it always correct? (Tests my monochrome-only heuristic.)
3. Would you inline the sprite, or fetch it as a static file? (Decides how much to invest in the cross-document `<use>` theming path.)

## What's next

- **Export modes:** individual cleaned SVGs and a zip bundle, for teams that don't use sprites.
- **Gradient support in preview:** hoist and de-duplicate `<defs>` to the sprite root.
- **Duplicate-id handling:** auto-suffix or warn on collisions.
- **Optional optimization passes** (precision rounding, path merging) behind a toggle.