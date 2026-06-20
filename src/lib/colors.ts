/**
 * Color handling: decide whether an icon is monochrome (safe to make themeable)
 * or multicolor (must be preserved), then act accordingly.
 *
 * Monochrome  -> remap its single color to `currentColor` so CSS can theme it.
 * Multicolor  -> leave every color untouched to preserve the artwork.
 */

export type ColorMode = "themeable" | "preserved"

const NON_COLORS = new Set(["none", "transparent", "currentcolor", "inherit"])

/**
 * Collect distinct meaningful colors across BOTH fill and stroke.
 * Ignores none/transparent/currentColor/inherit and gradient refs (url(#id)),
 * which are not flat colors and must never be remapped.
 */
export function collectColors(svg: SVGSVGElement): Set<string> {
	const colors = new Set<string>()
	const all = [svg, ...Array.from(svg.querySelectorAll("*"))]

	for (const el of all) {
		for (const attrName of ["fill", "stroke"]) {
			const raw = el.getAttribute(attrName)
			if (!raw) continue
			const value = raw.trim().toLowerCase()

			if (NON_COLORS.has(value)) continue
			if (value.startsWith("url(")) continue // gradient/pattern ref — not a flat color

			colors.add(value)
		}
	}
	return colors
}

/** An icon is themeable only if it uses exactly one meaningful flat color. */
export function classifyColorMode(svg: SVGSVGElement): ColorMode {
	return collectColors(svg).size <= 1 ? "themeable" : "preserved"
}

/**
 * If the icon is monochrome, remap its single fill/stroke color to currentColor.
 * If multicolor, do nothing. Returns the mode so callers can badge the icon.
 */
export function applyCurrentColor(svg: SVGSVGElement): ColorMode {
	const mode = classifyColorMode(svg)
	if (mode === "preserved") return mode

	const all = [svg, ...Array.from(svg.querySelectorAll("*"))]
	for (const el of all) {
		for (const attrName of ["fill", "stroke"]) {
			const raw = el.getAttribute(attrName)
			if (!raw) continue
			const value = raw.trim().toLowerCase()

			if (NON_COLORS.has(value)) continue
			if (value.startsWith("url(")) continue

			el.setAttribute(attrName, "currentColor")
		}
	}
	return mode
}
