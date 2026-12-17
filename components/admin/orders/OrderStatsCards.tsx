"use client"

import { useEffect, useState } from "react"
import { Banknote, ChevronDown, RotateCcw, ShoppingBag } from "lucide-react"
import api from "@/lib/axios"
import type { OrderStat, OrderStats } from "@/lib/orderStats"
import { cn } from "@/lib/utils"
import { presetRange, rangeValid, type DateRange } from "@/components/admin/accounting/DateRangePicker"
import { percent } from "@/components/admin/dashboard/CardParts"
import { ORDER_STAGES, stagesTotal } from "@/components/admin/orderStages"
import TakaAmount from "@/components/admin/TakaAmount"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Period = "all" | "today" | "3d" | "7d" | "thisMonth" | "custom"

/** `prefix` goes in front of each table title: "All Orders", "Today Order Amount"… */
const PERIODS: { value: Period; label: string; prefix: string }[] = [
  { value: "all", label: "All", prefix: "All" },
  { value: "today", label: "Today", prefix: "Today" },
  { value: "3d", label: "3 Days", prefix: "3 Days" },
  { value: "7d", label: "7 Days", prefix: "7 Days" },
  { value: "thisMonth", label: "This Month", prefix: "This Month" },
  { value: "custom", label: "Custom Range", prefix: "" },
]

type Kind = "count" | "amount"

const KIND_LABEL: Record<Kind, string> = { count: "Orders", amount: "Order Amount" }

export type PipelineFilter = keyof OrderStats["byStatus"] | "ALL"

/** Local midnight of `from` up to local midnight after `to`, as exact instants. */
function toInstants(range: DateRange) {
  const end = new Date(`${range.to}T00:00:00`)
  end.setDate(end.getDate() + 1)
  return { from: new Date(`${range.from}T00:00:00`).toISOString(), to: end.toISOString() }
}

/**
 * Order count and value per pipeline stage for the chosen period (see
 * `getOrderStats` for what each figure covers), as one table. The head holds
 * the totals and opens or closes the stage rows. Clicking a stage row filters
 * the list to that stage, and clicking it again clears the filter; the figures
 * themselves stay independent of the list's search and filters. Change
 * `refreshKey` to reload after an order is edited.
 */
export default function OrderStatsCards({
  refreshKey,
  activeStatus,
  onSelectStatus,
}: {
  refreshKey: number
  /** The list's current pipeline filter; its row is highlighted. */
  activeStatus: string
  /** Called with the clicked stage, or "ALL" when the selected stage is clicked again. */
  onSelectStatus: (status: PipelineFilter) => void
}) {
  const [period, setPeriod] = useState<Period>("all")
  const [custom, setCustom] = useState<DateRange>({ from: "", to: "" })
  const [retry, setRetry] = useState(0)
  // "both" is the single table on wider screens; "count" and "amount" are the two tables on phones.
  const [open, setOpen] = useState({ both: false, count: false, amount: false })
  // Tagged with the period it belongs to, so figures never show under another period's title.
  const [result, setResult] = useState<{ key: string; stats: OrderStats | null } | null>(null)

  const customValid = rangeValid(custom)
  const key = period === "custom" ? `${custom.from}_${custom.to}` : period
  const ready = period !== "custom" || customValid

  useEffect(() => {
    if (!ready) return
    const controller = new AbortController()
    // Typing a date passes through valid but unintended values, so wait for a pause.
    const timer = setTimeout(async () => {
      try {
        // Presets resolve here, not on selection, so a tab left open overnight moves to the new day.
        // "All" sends no range: every order, of any date.
        const params =
          period === "all"
            ? {}
            : toInstants(period === "custom" ? { from: custom.from, to: custom.to } : presetRange(period))
        const res = await api.get<OrderStats>("/admin/orders/stats", { params, signal: controller.signal })
        setResult({ key, stats: res.data })
      } catch (error) {
        if (controller.signal.aborted) return
        console.error("Failed to fetch order stats:", error)
        setResult({ key, stats: null })
      }
    }, period === "custom" ? 400 : 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [ready, key, period, custom.from, custom.to, refreshKey, retry])

  const current = ready && result?.key === key ? result : null
  const stats = current?.stats ?? null
  const failed = current !== null && stats === null
  const prefix = PERIODS.find((p) => p.value === period)!.prefix

  function choosePeriod(next: Period) {
    // Start the custom range from whatever was on screen ("All" has no range: start from this month).
    if (next === "custom" && period !== "custom") setCustom(presetRange(period === "all" ? "thisMonth" : period))
    setPeriod(next)
  }

  function renderValue(stat: OrderStat | undefined, kind: Kind, skeletonClass: string) {
    if (!stat) return failed || !ready ? "—" : <Skeleton className={cn("my-0.5 ml-auto", skeletonClass)} />
    if (kind === "count") return stat.count.toLocaleString("en-IN")
    return <TakaAmount value={stat.amount} />
  }

  return (
    <section aria-label="Order statistics" className="w-full space-y-3 lg:w-3/5">
      <div className="flex flex-wrap gap-1.5">
        {PERIODS.map((p) => (
          <Button
            key={p.value}
            type="button"
            size="sm"
            variant={period === p.value ? "default" : "outline"}
            aria-pressed={period === p.value}
            onClick={() => choosePeriod(p.value)}
            className="grow text-xs sm:grow-0"
          >
            {p.label}
          </Button>
        ))}
      </div>

      {period === "custom" && (
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-end">
          <label className="min-w-0 space-y-1 text-xs text-muted-foreground">
            <span>From</span>
            <Input
              type="date"
              value={custom.from}
              max={custom.to || undefined}
              onChange={(e) => setCustom({ ...custom, from: e.target.value })}
              className="min-w-0 bg-card px-2 sm:w-40"
            />
          </label>
          <label className="min-w-0 space-y-1 text-xs text-muted-foreground">
            <span>To</span>
            <Input
              type="date"
              value={custom.to}
              min={custom.from || undefined}
              onChange={(e) => setCustom({ ...custom, to: e.target.value })}
              className="min-w-0 bg-card px-2 sm:w-40"
            />
          </label>
          {!customValid && (
            <p className="col-span-2 text-xs text-rose-600 sm:pb-2.5">Pick a valid start and end date.</p>
          )}
        </div>
      )}

      {failed && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-xs text-rose-600">
          Could not load the order statistics.
          <Button type="button" size="sm" variant="outline" onClick={() => setRetry((n) => n + 1)}>
            <RotateCcw size={13} /> Try again
          </Button>
        </div>
      )}

      {/* Phones get one table per figure, so each fits the screen; wider screens get both in one. */}
      {(
        [
          { id: "both", kinds: ["count", "amount"], className: "hidden sm:block" },
          { id: "count", kinds: ["count"], className: "sm:hidden" },
          { id: "amount", kinds: ["amount"], className: "sm:hidden" },
        ] as const
      ).map(({ id, kinds, className }) => (
        <PipelineTable
          key={id}
          id={id}
          className={className}
          kinds={kinds}
          title={[prefix, KIND_LABEL[kinds.length === 1 ? kinds[0] : "count"]].filter(Boolean).join(" ")}
          stats={stats}
          renderValue={renderValue}
          open={open[id]}
          onToggle={() => setOpen((o) => ({ ...o, [id]: !o[id] }))}
          activeStatus={activeStatus}
          onSelectStatus={onSelectStatus}
        />
      ))}
      {period !== "all" && (
        <p className="text-[11px] text-muted-foreground">
          Delivered: orders marked delivered in this period, whenever they were placed. Everything else: orders placed
          in this period, by current status.
        </p>
      )}
    </section>
  )
}

/**
 * One collapsible pipeline table. The head carries the totals and opens or
 * closes the stage rows; a stage row filters the list. With one kind, the
 * percentage under each stage is that figure's share; with both, the order share.
 */
function PipelineTable({
  id,
  className,
  kinds,
  title,
  stats,
  renderValue,
  open,
  onToggle,
  activeStatus,
  onSelectStatus,
}: {
  id: string
  className?: string
  kinds: readonly Kind[]
  title: string
  stats: OrderStats | null
  renderValue: (stat: OrderStat | undefined, kind: Kind, skeletonClass: string) => React.ReactNode
  open: boolean
  onToggle: () => void
  activeStatus: string
  onSelectStatus: (status: PipelineFilter) => void
}) {
  const shareKind = kinds[0]
  const bodyId = `order-stats-${id}`
  return (
    <Card className={cn("min-w-0 gap-0 overflow-hidden p-0", className)}>
      <Table>
        <TableHeader>
          <TableRow onClick={onToggle} className="cursor-pointer bg-muted/50 hover:bg-muted">
            <TableHead className="h-auto py-3 pl-4">
              {/* Keyboard users toggle through this button; its click bubbles to the row. */}
              <button
                type="button"
                aria-expanded={open}
                aria-controls={bodyId}
                className="flex cursor-pointer items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg",
                    kinds.length === 1 && kinds[0] === "amount" ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-sky-700"
                  )}
                >
                  {kinds.length === 1 && kinds[0] === "amount" ? (
                    <Banknote className="size-5" aria-hidden />
                  ) : (
                    <ShoppingBag className="size-5" aria-hidden />
                  )}
                </span>
                <span className="text-base font-semibold text-foreground">{title}</span>
                <ChevronDown
                  className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
                  aria-hidden
                />
              </button>
            </TableHead>
            {kinds.map((kind, i) => (
              <TableHead key={kind} className={cn("h-auto py-3 text-right", i === kinds.length - 1 && "pr-4")}>
                {kinds.length > 1 && <div className="text-[11px] font-medium text-muted-foreground">{KIND_LABEL[kind]}</div>}
                <div className="text-xl font-bold tabular-nums text-foreground">
                  {renderValue(stats?.total, kind, kind === "count" ? "h-6 w-12" : "h-6 w-20")}
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody id={bodyId} hidden={!open}>
          {ORDER_STAGES.map(({ status, label, icon: StageIcon, color }) => {
            const stat = stats?.byStatus[status]
            const selected = activeStatus === status
            const share = stats ? percent(stats.byStatus[status][shareKind], stagesTotal(stats, shareKind)) : null
            return (
              <TableRow
                key={status}
                data-state={selected ? "selected" : undefined}
                onClick={() => onSelectStatus(selected ? "ALL" : status)}
                className={cn("cursor-pointer", selected && "bg-primary/5 hover:bg-primary/10")}
              >
                <TableCell className={cn("pl-4", selected && "shadow-[inset_3px_0_0_var(--color-primary)]")}>
                  {/* Keyboard users reach the row through this button; its click bubbles to the row. */}
                  <button
                    type="button"
                    aria-pressed={selected}
                    title={selected ? "Show all orders" : `Show ${label.toLowerCase()} orders`}
                    className="flex cursor-pointer items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg text-white", color)}>
                      <StageIcon className="size-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm font-medium">{label}</span>
                      <span className="block text-[11px] tabular-nums text-muted-foreground">
                        {share === null ? "—" : `${Number(share.toFixed(1))}%`}
                      </span>
                    </span>
                  </button>
                </TableCell>
                {kinds.map((kind, i) => (
                  <TableCell
                    key={kind}
                    className={cn("text-right text-sm font-semibold tabular-nums", i === kinds.length - 1 && "pr-4")}
                  >
                    {renderValue(stat, kind, kind === "count" ? "h-4 w-10" : "h-4 w-16")}
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}
