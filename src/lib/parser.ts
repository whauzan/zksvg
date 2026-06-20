import { fileNameToId } from "./slug"
import type { ParseResult, RawSvgFile } from "./types"

const DEFAULT_VIEWBOX = "0 0 24 24"

/**
 * Parse a raw SVG file into a structured ParsedIcon.
 * Never throws — malformed input returns { ok: false } so the batch can continue.
 */
export function parseSvg(file: RawSvgFile): ParseResult {
	const doc = new DOMParser().parseFromString(file.content, "image/svg+xml")

	// DOMParser does not throw on malformed XML; it injects a <parsererror> node.
	if (doc.querySelector("parsererror")) {
		return {
			ok: false,
			name: file.name,
			error: "Invalid SVG: XML could not be parsed",
		}
	}

	const svg = doc.querySelector("svg")
	if (!svg) {
		return { ok: false, name: file.name, error: "No <svg> root element found" }
	}

	const viewBox = resolveViewBox(svg)
	const inner = serializeChildren(svg)

	if (inner.trim().length === 0) {
		return { ok: false, name: file.name, error: "SVG has no drawable content" }
	}

	return {
		ok: true,
		icon: {
			id: fileNameToId(file.name),
			originalName: file.name,
			viewBox,
			inner,
			originalSize: file.content.length,
		},
	}
}

/**
 * Read the viewBox. If absent, derive one from width/height. If neither, fall back.
 */
function resolveViewBox(svg: SVGSVGElement): string {
	const explicit = svg.getAttribute("viewBox")
	if (explicit && explicit.trim().length > 0) return explicit.trim()

	const w = svg.getAttribute("width")
	const h = svg.getAttribute("height")
	if (w && h) {
		const wNum = Number.parseFloat(w)
		const hNum = Number.parseFloat(h)
		if (Number.isFinite(wNum) && Number.isFinite(hNum) && wNum > 0 && hNum > 0) {
			return `0 0 ${wNum} ${hNum}`
		}
	}

	return DEFAULT_VIEWBOX
}

/** Serialize the inner children of the <svg> root back into a markup string. */
function serializeChildren(svg: SVGSVGElement): string {
	const serializer = new XMLSerializer()
	let out = ""
	for (const child of Array.from(svg.childNodes)) {
		out += serializer.serializeToString(child)
	}
	return out
}
