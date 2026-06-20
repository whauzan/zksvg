import { Dropzone } from "./components/Dropzone"
import type { RawSvgFile } from "./lib/types"

function App() {
	const handleFilesRead = (files: RawSvgFile[]) => {
		console.log(`Read ${files.length} SVG file(s):`)
		for (const file of files) {
			console.log(`--- ${file.name} ---`)
			console.log(file.content)
		}
	}

	return (
		<main className="mx-auto max-w-3xl p-8">
			<h1 className="mb-6 font-semibold text-2xl text-slate-900">zkSVG</h1>
			<Dropzone onFilesRead={handleFilesRead} />
		</main>
	)
}

export default App
