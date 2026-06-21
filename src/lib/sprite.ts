import type { ParsedIcon } from "./types"

/** A single icon after full processing, ready to render and export. */
export type ProcessedIcon = {
	id: string
	originalName: string
	viewBox: string
	colorMode: "themeable" | "preserved"
	originalSize: number
	cleanedSize: number
	hasPaintServerRef: boolean
}

/**
 * Serialize a cleaned icon into a <symbol> element string.
 * The symbol carries the icon's id + viewBox; its body is the icon's inner
 * markup (the children of the original <svg>, already sanitized + recolored).
 */
export function toSymbol(icon: ParsedIcon): string {
	const inner = serializeChildren(icon.svg)
	return `<symbol id="${icon.id}" viewBox="${icon.viewBox}">${inner}</symbol>`
}

/**
 * Compile an array of cleaned icons into a single sprite sheet string:
 * one hidden root <svg> containing every <symbol>.
 */
export function compileSprite(icons: ParsedIcon[]): string {
	const symbols = icons.map(toSymbol).join("\n  ")
	return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n  ${symbols}\n</svg>`
}

/** Build the display/export metadata for one processed icon. */
export function toProcessedIcon(
	icon: ParsedIcon,
	colorMode: "themeable" | "preserved",
): ProcessedIcon {
	const symbol = toSymbol(icon)
	return {
		id: icon.id,
		originalName: icon.originalName,
		viewBox: icon.viewBox,
		colorMode,
		originalSize: icon.originalSize,
		cleanedSize: symbol.length,
		hasPaintServerRef: /url\(#/.test(symbol),
	}
}

/** Serialize the inner children of an <svg> element into a markup string. */
function serializeChildren(svg: SVGSVGElement): string {
	const serializer = new XMLSerializer()
	let out = ""
	for (const child of Array.from(svg.childNodes)) {
		out += serializer.serializeToString(child)
	}
	// XMLSerializer re-declares the SVG namespace on every top-level child when
	// serialized in isolation. The sprite root already declares it, so strip the
	// redundant per-element xmlns to avoid bloating every symbol.
	return out.replace(/\s+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "")
}
