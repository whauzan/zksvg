import { useState } from "react"
import type { ProcessedIcon } from "../lib/sprite"

type ExportPanelProps = {
	sprite: string
	icons: ProcessedIcon[]
}

export function ExportPanel({ sprite, icons }: ExportPanelProps) {
	const [copied, setCopied] = useState<"sprite" | "usage" | null>(null)

	const downloadSprite = () => {
		const blob = new Blob([sprite], { type: "image/svg+xml" })
		const url = URL.createObjectURL(blob)
		const a = document.createElement("a")
		a.href = url
		a.download = "sprite.svg"
		document.body.appendChild(a)
		a.click()
		a.remove()
		URL.revokeObjectURL(url) // free the blob URL
	}

	const copy = async (text: string, which: "sprite" | "usage") => {
		try {
			await navigator.clipboard.writeText(text)
			setCopied(which)
			setTimeout(() => setCopied(null), 1500)
		} catch {
			// Clipboard can fail (permissions, insecure context), fail quietly.
		}
	}

	// Usage example built from the user's actual first icon id, so it's paste-ready.
	const exampleId = icons[0]?.id ?? "icon-name"
	const usageSnippet = [
		"<!-- 1. Inject the sprite once, near the top of <body> -->",
		"<!-- (paste sprite.svg contents, or fetch and inline it) -->",
		"",
		"<!-- 2. Reference any icon by id -->",
		`<svg class="icon"><use href="#${exampleId}" /></svg>`,
		"",
		"<!-- 3. Themeable icons follow CSS color -->",
		`<svg class="icon" style="color: #6d28d9"><use href="#${exampleId}" /></svg>`,
	].join("\n")

	return (
		<section className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
			<h2 className="mb-4 font-mono text-slate-900 text-sm">export</h2>

			<div className="flex flex-wrap gap-2">
				<button
					type="button"
					onClick={downloadSprite}
					className="rounded-md bg-violet-600 px-3 py-1.5 font-medium text-sm text-white hover:bg-violet-700"
				>
					Download sprite.svg
				</button>
				<button
					type="button"
					onClick={() => copy(sprite, "sprite")}
					className="rounded-md border border-slate-200 px-3 py-1.5 font-medium text-slate-700 text-sm hover:bg-slate-50"
				>
					{copied === "sprite" ? "Copied" : "Copy sprite markup"}
				</button>
			</div>

			<div className="mt-5">
				<div className="mb-2 flex items-center justify-between">
					<span className="font-mono text-slate-500 text-xs">how to use it</span>
					<button
						type="button"
						onClick={() => copy(usageSnippet, "usage")}
						className="rounded font-mono text-violet-600 text-xs hover:text-violet-700"
					>
						{copied === "usage" ? "Copied" : "Copy"}
					</button>
				</div>
				<pre className="overflow-x-auto rounded-md bg-slate-900 p-4 font-mono text-[11px] text-slate-100 leading-relaxed">
					{usageSnippet}
				</pre>
			</div>
		</section>
	)
}
