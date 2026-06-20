import { useState } from "react"
import { Dropzone } from "./components/Dropzone"
import { parseSvg } from "./lib/parser"
import type { ParseResult, RawSvgFile } from "./lib/types"

function App() {
	const [results, setResults] = useState<ParseResult[]>([])

	const handleFilesRead = (files: RawSvgFile[]) => {
		setResults(files.map(parseSvg))
	}

	return (
		<main className="mx-auto max-w-3xl p-8">
			<h1 className="mb-6 font-semibold text-2xl text-slate-900">zkSVG</h1>
			<Dropzone onFilesRead={handleFilesRead} />

			{results.length > 0 && (
				<ul className="mt-6 space-y-2">
					{results.map((result) =>
						result.ok ? (
							<li
								key={result.icon.id}
								className="rounded border border-slate-200 p-3 font-mono text-sm"
							>
								<span className="text-slate-900">{result.icon.id}</span>{" "}
								<span className="text-slate-500">
									viewBox="{result.icon.viewBox}" · {result.icon.originalSize}B
								</span>
							</li>
						) : (
							<li
								key={result.name}
								className="rounded border border-red-200 bg-red-50 p-3 font-mono text-red-700 text-sm"
							>
								{result.name}: {result.error}
							</li>
						),
					)}
				</ul>
			)}
		</main>
	)
}

export default App
