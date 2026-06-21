import { useCallback, useRef, useState } from "react"
import { cn } from "../lib/cn"
import type { RawSvgFile } from "../lib/types"

type DropzoneProps = {
	onFilesRead: (files: RawSvgFile[], skippedCount: number) => void
}

function isSvgFile(file: File): boolean {
	return file.name.toLowerCase().endsWith(".svg") || file.type === "image/svg+xml"
}

async function readFiles(fileList: FileList): Promise<{ files: RawSvgFile[]; skipped: number }> {
	const all = Array.from(fileList)
	const svgFiles = all.filter(isSvgFile)
	const skipped = all.length - svgFiles.length
	const files = await Promise.all(
		svgFiles.map(async (file) => ({
			name: file.name,
			content: await file.text(),
		})),
	)
	return { files, skipped }
}

export function Dropzone({ onFilesRead }: DropzoneProps) {
	const [isDragging, setIsDragging] = useState(false)
	const inputRef = useRef<HTMLInputElement>(null)

	const handleFiles = useCallback(
		async (fileList: FileList | null) => {
			if (!fileList || fileList.length === 0) return
			const { files, skipped } = await readFiles(fileList)
			onFilesRead(files, skipped)
		},
		[onFilesRead],
	)

	const handleDrop = useCallback(
		(e: React.DragEvent<HTMLButtonElement>) => {
			e.preventDefault()
			setIsDragging(false)
			void handleFiles(e.dataTransfer.files)
		},
		[handleFiles],
	)

	const handleDragOver = useCallback((e: React.DragEvent<HTMLButtonElement>) => {
		e.preventDefault()
		setIsDragging(true)
	}, [])

	const handleDragLeave = useCallback((e: React.DragEvent<HTMLButtonElement>) => {
		e.preventDefault()
		setIsDragging(false)
	}, [])

	return (
		<>
			<button
				type="button"
				onClick={() => inputRef.current?.click()}
				onDrop={handleDrop}
				onDragOver={handleDragOver}
				onDragLeave={handleDragLeave}
				aria-label="Drop SVG files here or click to browse"
				className={cn(
					"flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-12 transition-colors cursor-pointer",
					isDragging
						? "border-violet-500 bg-violet-50"
						: "border-slate-300 bg-slate-50 hover:border-slate-400",
				)}
			>
				<span className="font-medium text-slate-700">Drop SVG files here</span>
				<span className="text-slate-500 text-sm">or click to browse</span>
			</button>
			<input
				ref={inputRef}
				type="file"
				accept=".svg,image/svg+xml"
				multiple
				hidden
				onChange={(e) => {
					void handleFiles(e.target.files)
					e.target.value = "" // allow re-selecting the same file
				}}
			/>
		</>
	)
}
