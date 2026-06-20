/**
 * Normalize a filename into a sprite-safe symbol id.
 * "wallet-icon.svg" -> "icon-wallet-icon"
 * "Fire 02.svg"     -> "icon-fire-02"
 * "123abc.svg"      -> "icon-123abc"
 */
export function fileNameToId(fileName: string): string {
	const base = fileName
		.replace(/\.svg$/i, "") // drop extension
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-") // non-alphanumerics -> single hyphen
		.replace(/^-+|-+$/g, "") // trim leading/trailing hyphens

	// Guard against empty result (e.g. filename was ".svg" or "###.svg")
	const safe = base.length > 0 ? base : "icon"
	return `icon-${safe}`
}
