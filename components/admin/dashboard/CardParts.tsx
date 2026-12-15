import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

export const percent = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0)

const formatPercent = (value: number) => `${Number(value.toFixed(1))}%`

export function RatePill({ label, value }: { label: string; value: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-sky-100 px-3 py-1.5 text-xs font-medium text-sky-700">
      <span className="size-2 rounded-full bg-sky-500" aria-hidden />
      {label}
      <span className="font-bold tabular-nums">{formatPercent(value)}</span>
    </span>
  )
}

/** Label, share and value above a progress bar. */
export function ProgressRow({ label, value, share, bar }: { label: string; value: React.ReactNode; share: number; bar: string }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline gap-2 text-sm">
        <span className="truncate text-foreground">{label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">({formatPercent(share)})</span>
        <span className="ml-auto shrink-0 font-semibold tabular-nums">{value}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", bar)} style={{ width: `${share}%` }} />
      </div>
    </div>
  )
}

export function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mt-auto inline-flex items-center gap-1 self-start pt-6 text-sm font-medium text-sky-600 hover:underline">
      {children} <ArrowRight className="size-4" aria-hidden />
    </Link>
  )
}
