import { cn } from "../lib/cn"
import type { ProcessedIcon } from "../lib/sprite"

type IconCardProps = { icon: ProcessedIcon; theme: "light" | "dark" }

export function IconCard({ icon, theme }: IconCardProps) {
	return (
		<div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4">
			{/* Preview cell — checkerboard signals transparency; inherits `color` from
          the theme toggle so themeable icons visibly follow CSS. */}
			<div
				data-theme={theme}
				className="checkerboard flex aspect-square items-center justify-center rounded-md"
			>
				{icon.hasPaintServerRef ? (
					<div className="flex flex-col items-center gap-1 text-slate-400">
						<span className="text-2xl leading-none">∿</span>
					</div>
				) : (
					<svg className="h-10 w-10" aria-label={icon.id}>
						<use href={`#${icon.id}`} />
					</svg>
				)}
			</div>

			{/* Metadata — monospace, because these are machine facts. */}
			<div className="flex flex-col gap-1.5">
				<span className="truncate font-mono text-slate-900 text-xs" title={icon.id}>
					{icon.id}
				</span>
				<div className="flex items-center gap-2 font-mono text-[11px]">
					<Badge mode={icon.colorMode} />
					<span className="text-slate-400">
						{formatBytes(icon.originalSize)} → {formatBytes(icon.cleanedSize)}
					</span>
				</div>
				{icon.hasPaintServerRef && (
					<span className="font-mono text-[10px] text-amber-600">gradient · preview limited</span>
				)}
			</div>
		</div>
	)
}

function Badge({ mode }: { mode: "themeable" | "preserved" }) {
	return (
		<span
			className={cn(
				"rounded px-1.5 py-0.5 font-medium",
				mode === "themeable" ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-600",
			)}
		>
			{mode}
		</span>
	)
}

function formatBytes(n: number): string {
	return n < 1024 ? `${n}B` : `${(n / 1024).toFixed(1)}KB`
}
