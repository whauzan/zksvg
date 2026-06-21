import { useState } from "react"
import { Dropzone } from "./components/Dropzone"
import { applyCurrentColor } from "./lib/colors"
import { parseSvg } from "./lib/parser"
import { sanitize } from "./lib/sanitize"
import { compileSprite, type ProcessedIcon, toProcessedIcon } from "./lib/sprite"
import type { RawSvgFile } from "./lib/types"

type FailedIcon = { name: string; error: string }

function App() {
	const [icons, setIcons] = useState<ProcessedIcon[]>([])
	const [failures, setFailures] = useState<FailedIcon[]>([])
	const [sprite, setSprite] = useState<string>("")

	const handleFilesRead = (files: RawSvgFile[]) => {
		const processed: ProcessedIcon[] = []
		const failed: FailedIcon[] = []
		const cleanedSvgs = []

		for (const file of files) {
			const result = parseSvg(file)
			if (!result.ok) {
				failed.push({ name: result.name, error: result.error })
				continue
			}
			sanitize(result.icon.svg)
			const mode = applyCurrentColor(result.icon.svg)
			processed.push(toProcessedIcon(result.icon, mode))
			cleanedSvgs.push(result.icon)
		}

		setIcons(processed)
		setFailures(failed)
		setSprite(compileSprite(cleanedSvgs))
	}

	return (
		<main className="mx-auto max-w-3xl p-8">
			<h1 className="mb-6 font-semibold text-2xl text-slate-900">zkSVG</h1>
			<Dropzone onFilesRead={handleFilesRead} />

			{icons.length > 0 && (
				<ul className="mt-6 space-y-2">
					{icons.map((icon) => (
						<li key={icon.id} className="rounded border border-slate-200 p-3 font-mono text-sm">
							<span className="text-slate-900">{icon.id}</span>{" "}
							<span className="text-slate-500">
								{icon.colorMode} · {icon.originalSize}B → {icon.cleanedSize}B
							</span>
						</li>
					))}
				</ul>
			)}

			{failures.length > 0 && (
				<ul className="mt-2 space-y-2">
					{failures.map((f) => (
						<li
							key={f.name}
							className="rounded border border-red-200 bg-red-50 p-3 font-mono text-red-700 text-sm"
						>
							{f.name}: {f.error}
						</li>
					))}
				</ul>
			)}

			{sprite && (
				<pre className="mt-6 overflow-x-auto rounded border border-slate-200 bg-slate-50 p-4 text-xs">
					{sprite}
				</pre>
			)}
		</main>
	)
}

export default App
