/** A raw SVG file read from disk, before any parsing or processing. */
export type RawSvgFile = {
	name: string // original filename, e.g. "wallet-icon.svg"
	content: string // raw SVG text
}
