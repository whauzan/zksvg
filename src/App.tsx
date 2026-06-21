import { useState } from "react"
import { Dropzone } from "./components/Dropzone"
import { ExportPanel } from "./components/ExportPanel"
import { IconCard } from "./components/IconCard"
import { cn } from "./lib/cn"
import { applyCurrentColor } from "./lib/colors"
import { parseSvg } from "./lib/parser"
import { sanitize } from "./lib/sanitize"
import { compileSprite, type ProcessedIcon, toProcessedIcon } from "./lib/sprite"
import type { RawSvgFile } from "./lib/types"

type FailedIcon = { name: string; error: string }
type Theme = "light" | "dark"

const SAMPLE_FILES = ["fire.svg", "usdc.svg", "security-test.svg"]

function App() {
	const [icons, setIcons] = useState<ProcessedIcon[]>([])
	const [failures, setFailures] = useState<FailedIcon[]>([])
	const [sprite, setSprite] = useState("")
	const [theme, setTheme] = useState<Theme>("light")
	const [skipped, setSkipped] = useState(0)

	const loadSamples = async () => {
		const files: RawSvgFile[] = await Promise.all(
			SAMPLE_FILES.map(async (name) => {
				const res = await fetch(`/samples/${name}`)
				const content = await res.text()
				return { name, content }
			}),
		)
		handleFilesRead(files)
	}

	const handleFilesRead = (files: RawSvgFile[], skippedCount = 0) => {
		setSkipped(skippedCount)
		const processed: ProcessedIcon[] = []
		const failed: FailedIcon[] = []
		const cleaned = []
		for (const file of files) {
			const result = parseSvg(file)
			if (!result.ok) {
				failed.push({ name: result.name, error: result.error })
				continue
			}
			sanitize(result.icon.svg)
			const mode = applyCurrentColor(result.icon.svg)
			processed.push(toProcessedIcon(result.icon, mode))
			cleaned.push(result.icon)
		}
		setIcons(processed)
		setFailures(failed)
		setSprite(compileSprite(cleaned))
	}

	return (
		<main className="mx-auto max-w-5xl p-8">
			<h1 className="mb-6 font-semibold text-2xl text-slate-900">zkSVG</h1>
			<Dropzone onFilesRead={handleFilesRead} />

			{icons.length === 0 && failures.length === 0 && (
				<div className="mt-8 flex flex-col items-center gap-3 rounded-lg border border-slate-200 border-dashed py-12 text-center">
					<p className="text-slate-500 text-sm">
						No icons yet. Drop some SVGs above, or try a few samples.
					</p>
					<button
						type="button"
						onClick={loadSamples}
						className="rounded-md bg-violet-600 px-4 py-2 font-medium text-sm text-white hover:bg-violet-700"
					>
						Load sample icons
					</button>
				</div>
			)}

			{skipped > 0 && (
				<p className="mt-3 font-mono text-amber-600 text-sm">
					Skipped {skipped} non-SVG file{skipped === 1 ? "" : "s"}.
				</p>
			)}

			{sprite && (
				<div
					style={{
						position: "absolute",
						width: 0,
						height: 0,
						overflow: "hidden",
					}}
					// biome-ignore lint/security/noDangerouslySetInnerHtml: sprite is sanitized in-pipeline
					dangerouslySetInnerHTML={{ __html: sprite }}
				/>
			)}

			{failures.length > 0 && (
				<ul className="mt-4 space-y-2">
					{failures.map((f) => (
						<li
							key={f.name}
							className="rounded-lg border border-red-200 bg-red-50 p-3 font-mono text-red-700 text-sm"
						>
							{f.name}: {f.error}
						</li>
					))}
				</ul>
			)}

			{icons.length > 0 && (
				<section className="mt-8">
					<div className="mb-4">
						<div className="flex items-center justify-between">
							<span className="font-mono text-slate-500 text-sm">
								{icons.length} icon{icons.length === 1 ? "" : "s"}
							</span>
							<button
								type="button"
								onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
								className="rounded-md border border-slate-200 px-3 py-1.5 font-mono text-slate-600 text-xs hover:bg-slate-50"
							>
								theme: {theme}
							</button>
						</div>
						<p className="mt-1 text-slate-400 text-xs">
							Each icon below is rendered live from your generated sprite via{" "}
							<code className="font-mono text-slate-500">&lt;use href="#id"&gt;</code> — toggle the
							theme to watch themeable icons follow CSS color.
						</p>
					</div>

					{/* The color set here cascades into every themeable icon via currentColor. */}
					<div
						className={cn(
							"grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4",
							theme === "dark" ? "text-red-100 fill-red-900" : "text-red-800 fill-red-100",
						)}
					>
						{icons.map((icon) => (
							<IconCard icon={icon} theme={theme} key={icon.id} />
						))}
					</div>
				</section>
			)}

			{icons.length > 0 && <ExportPanel sprite={sprite} icons={icons} />}
		</main>
	)
}

export default App
