/**
 * Sanitization passes. Each mutates the given <svg> element in place and returns it,
 * so they compose: sanitize(svg) => stripUnsafe(stripEditorBloat(stripDimensions(svg))).
 */

/** Remove root width/height so CSS controls icon size. */
export function stripDimensions(svg: SVGSVGElement): SVGSVGElement {
	svg.removeAttribute("width")
	svg.removeAttribute("height")
	return svg
}

/**
 * Remove editor bloat: <metadata>, <title>, <desc>, comment nodes,
 * and UNREFERENCED <defs>. Referenced defs (gradients/clipPaths/masks the
 * icon actually uses) are preserved.
 */
export function stripEditorBloat(svg: SVGSVGElement): SVGSVGElement {
	// Drop metadata/title/desc outright — not needed for rendering.
	for (const el of svg.querySelectorAll("metadata, title, desc")) {
		el.remove()
	}

	// Remove comment nodes anywhere in the tree.
	removeComments(svg)

	// Remove only defs whose ids are never referenced.
	pruneUnreferencedDefs(svg)

	return svg
}

/**
 * Replace <a> elements that have no href/xlink:href with their children,
 * preserving the graphic content but dropping the now-purposeless link wrapper.
 */
function unwrapHreflessAnchors(svg: SVGSVGElement): void {
	for (const anchor of Array.from(svg.querySelectorAll("a"))) {
		const hasHref = anchor.hasAttribute("href") || anchor.hasAttribute("xlink:href")
		if (hasHref) continue

		// Move children out in place, then remove the empty anchor.
		const parent = anchor.parentNode
		if (!parent) continue
		while (anchor.firstChild) {
			parent.insertBefore(anchor.firstChild, anchor)
		}
		anchor.remove()
	}
}

/**
 * Security pass — the "cleanroom". Remove script execution and external/script
 * navigation vectors so an untrusted SVG can't carry active content.
 */
export function stripUnsafe(svg: SVGSVGElement): SVGSVGElement {
	// Remove <script> and <foreignObject> (can embed arbitrary HTML/JS).
	for (const el of svg.querySelectorAll("script, foreignObject")) {
		el.remove()
	}

	// Walk every element; strip on* handlers and javascript: hrefs.
	const all = [svg, ...Array.from(svg.querySelectorAll("*"))]
	for (const el of all) {
		for (const attr of Array.from(el.attributes)) {
			const name = attr.name.toLowerCase()
			const value = attr.value.trim().toLowerCase()

			if (name.startsWith("on")) {
				el.removeAttribute(attr.name)
				continue
			}
			if ((name === "href" || name === "xlink:href") && value.startsWith("javascript:")) {
				el.removeAttribute(attr.name)
			}
		}
	}

	// Unwrap <a> elements that no longer have a href
	unwrapHreflessAnchors(svg)

	return svg
}

/** Compose all sanitization passes in order. */
export function sanitize(svg: SVGSVGElement): SVGSVGElement {
	return stripUnsafe(stripEditorBloat(stripDimensions(svg)))
}

// --- helpers ---

function removeComments(root: Node): void {
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_COMMENT)
	const comments: Comment[] = []
	let node = walker.nextNode()
	while (node) {
		comments.push(node as Comment)
		node = walker.nextNode()
	}
	for (const c of comments) c.remove()
}

/**
 * Remove <defs> children that are never referenced by url(#id) or href="#id".
 * Collects all referenced ids from the markup, then drops def entries whose id
 * isn't among them. A <defs> left empty is removed entirely.
 */
function pruneUnreferencedDefs(svg: SVGSVGElement): void {
	const defsList = Array.from(svg.querySelectorAll("defs"))
	if (defsList.length === 0) return

	const referencedIds = collectReferencedIds(svg)

	for (const defs of defsList) {
		for (const child of Array.from(defs.children)) {
			const id = child.getAttribute("id")
			if (!id || !referencedIds.has(id)) {
				child.remove()
			}
		}
		if (defs.children.length === 0) defs.remove()
	}
}

/** Gather every id referenced via url(#id), href="#id", or xlink:href="#id". */
function collectReferencedIds(svg: SVGSVGElement): Set<string> {
	const ids = new Set<string>()
	const all = [svg, ...Array.from(svg.querySelectorAll("*"))]

	for (const el of all) {
		for (const attr of Array.from(el.attributes)) {
			const v = attr.value
			// url(#id) in fill/stroke/filter/clip-path/mask/etc.
			for (const match of v.matchAll(/url\(#([^)]+)\)/g)) {
				ids.add(match[1].trim())
			}
			// href="#id" / xlink:href="#id"
			const name = attr.name.toLowerCase()
			if ((name === "href" || name === "xlink:href") && v.startsWith("#")) {
				ids.add(v.slice(1).trim())
			}
		}
	}
	return ids
}
