import { useState } from "react"
import { Dropzone } from "./components/Dropzone"
import { applyCurrentColor } from "./lib/colors"
import { parseSvg } from "./lib/parser"
import { sanitize } from "./lib/sanitize"
import type { ParseResult, RawSvgFile } from "./lib/types"

type Row =
	| { ok: true; id: string; viewBox: string; before: number; after: number }
	| { ok: false; name: string; error: string }

function App() {
	const [rows, setRows] = useState<Row[]>([])

	const handleFilesRead = (files: RawSvgFile[]) => {
		const next: Row[] = files.map((file) => {
			const result: ParseResult = parseSvg(file)
			if (!result.ok) return result
			const before = result.icon.svg.outerHTML.length
			sanitize(result.icon.svg)
			const mode = applyCurrentColor(result.icon.svg)
			console.log(result.icon.originalName, "->", mode)
			console.log(result.icon.svg.outerHTML)
			const after = result.icon.svg.outerHTML.length
			return {
				ok: true,
				id: result.icon.id,
				viewBox: result.icon.viewBox,
				before,
				after,
			}
		})
		setRows(next)
	}

	return (
		<main className="mx-auto max-w-3xl p-8">
			<h1 className="mb-6 font-semibold text-2xl text-slate-900">zkSVG</h1>
			<Dropzone onFilesRead={handleFilesRead} />
			{rows.length > 0 && (
				<ul className="mt-6 space-y-2">
					{rows.map((row) =>
						row.ok ? (
							<li key={row.id} className="rounded border border-slate-200 p-3 font-mono text-sm">
								<span className="text-slate-900">{row.id}</span>{" "}
								<span className="text-slate-500">
									viewBox="{row.viewBox}" · {row.before}B → {row.after}B
								</span>
							</li>
						) : (
							<li
								key={row.name}
								className="rounded border border-red-200 bg-red-50 p-3 font-mono text-red-700 text-sm"
							>
								{row.name}: {row.error}
							</li>
						),
					)}
				</ul>
			)}
		</main>
	)
}

export default App
