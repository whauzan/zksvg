/** A raw SVG file read from disk, before any parsing or processing. */
export type RawSvgFile = {
	name: string
	content: string
}

/** Result of parsing a single raw SVG file. */
export type ParseResult =
	| { ok: true; icon: ParsedIcon }
	| { ok: false; name: string; error: string }

/** A successfully parsed icon, before sanitization. */
export type ParsedIcon = {
	id: string
	originalName: string
	viewBox: string
	inner: string
	originalSize: number
}
