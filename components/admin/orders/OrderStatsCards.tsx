"use client"

import { useEffect, useState } from "react"
import { Banknote, ChevronDown, RotateCcw, ShoppingBag, type LucideIcon } from "lucide-react"
import api from "@/lib/axios"
import type { OrderStat, OrderStats } from "@/lib/orderStats"
import { cn } from "@/lib/utils"
import { presetRange, rangeValid, type DateRange } from "@/components/admin/accounting/DateRangePicker"
import { percent, ProgressRow } from "@/components/admin/dashboard/CardParts"
import { ORDER_STAGES, stagesTotal } from "@/components/admin/orderStages"
import TakaAmount from "@/components/admin/TakaAmount"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

type Period = "today" | "3d" | "7d" | "thisMonth" | "custom"

/** `prefix` goes in front of both card titles: "Today Orders", "7 Days Orders"… */
const PERIODS: { value: Period; label: string; prefix: string }[] = [
  { value: "today", label: "Today", prefix: "Today" },
  { value: "3d", label: "3 Days", prefix: "3 Days" },
  { value: "7d", label: "7 Days", prefix: "7 Days" },
  { value: "thisMonth", label: "This Month", prefix: "This Month" },
  { value: "custom", label: "Custom Range", prefix: "" },
]

const CARDS: { kind: "count" | "amount"; title: string; icon: LucideIcon; tile: string }[] = [
  { kind: "count", title: "Orders", icon: ShoppingBag, tile: "bg-sky-100 text-sky-700" },
  { kind: "amount", title: "Order Amount", icon: Banknote, tile: "bg-emerald-100 text-emerald-700" },
]

/** Local midnight of `from` up to local midnight after `to`, as exact instants. */
function toInstants(range: DateRange) {
  const end = new Date(`${range.to}T00:00:00`)
  end.setDate(end.getDate() + 1)
  return { from: new Date(`${range.from}T00:00:00`).toISOString(), to: end.toISOString() }
}

/**
 * Order count and value per pipeline stage for the chosen period (see
 * `getOrderStats` for what each figure covers). Independent of the list's own search and filters. Change
 * `refreshKey` to reload after an order is edited.
 */
export default function OrderStatsCards({ refreshKey }: { refreshKey: number }) {
  const [period, setPeriod] = useState<Period>("today")
  const [custom, setCustom] = useState<DateRange>({ from: "", to: "" })
  const [retry, setRetry] = useState(0)
  const [expanded, setExpanded] = useState({ count: false, amount: false })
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
        const range = period === "custom" ? { from: custom.from, to: custom.to } : presetRange(period)
        const res = await api.get<OrderStats>("/admin/orders/stats", {
          params: toInstants(range),
          signal: controller.signal,
        })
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
    // Start the custom range from whatever was on screen.
    if (next === "custom" && period !== "custom") setCustom(presetRange(period))
    setPeriod(next)
  }

  function renderValue(stat: OrderStat | undefined, kind: "count" | "amount", skeletonClass: string, onClick?: () => void) {
    if (!stat) return failed || !ready ? "—" : <Skeleton className={cn("my-0.5", skeletonClass)} />
    if (kind === "count") return stat.count.toLocaleString("en-IN")
    return <TakaAmount value={stat.amount} onClick={onClick} />
  }

  return (
    <section aria-label="Order statistics" className="@container space-y-3">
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

      <div className="grid items-start gap-4 @2xl:grid-cols-2">
        {CARDS.map(({ kind, title, icon: CardIcon, tile }) => {
          const open = expanded[kind]
          const toggle = () => setExpanded((prev) => ({ ...prev, [kind]: !prev[kind] }))
          return (
            <Card key={kind} className="min-w-0 gap-0 overflow-hidden p-0">
              {/* Same padding, gap and tile size as the stage rows, so icons, labels and values line up. */}
              <div className="relative flex items-center gap-3 px-4 py-4 text-foreground transition-colors hover:bg-muted/50">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", tile)}>
                  <CardIcon className="size-5" aria-hidden />
                </span>
                {/* `after` stretches the click area over the whole header. */}
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`order-stats-${kind}`}
                  onClick={toggle}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left text-base font-semibold after:absolute after:inset-0"
                >
                  {[prefix, title].filter(Boolean).join(" ")}
                  <ChevronDown
                    className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
                    aria-hidden
                  />
                </button>
                {/* The amount sits above that area so it keeps its tooltip; clicking it toggles too. */}
                <div
                  className={cn(
                    "shrink-0 whitespace-nowrap text-2xl font-bold leading-8 tabular-nums",
                    kind === "amount" && "relative z-10"
                  )}
                >
                  {renderValue(stats?.total, kind, "h-7 w-20", toggle)}
                </div>
              </div>
              <ul id={`order-stats-${kind}`} hidden={!open} className="divide-y divide-border border-t border-border px-4 py-1">
                {ORDER_STAGES.map(({ status, label, icon: StageIcon, color }) => (
                  <li key={status} className="flex items-center gap-3 py-3">
                    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg text-white", color)}>
                      <StageIcon className="size-4" aria-hidden />
                    </span>
                    <ProgressRow
                      label={label}
                      value={renderValue(stats?.byStatus[status], kind, "h-4 w-10")}
                      share={stats ? percent(stats.byStatus[status][kind], stagesTotal(stats, kind)) : 0}
                      bar={color}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          )
        })}
      </div>
      <p className="text-[11px] text-muted-foreground">
        Delivered: orders marked delivered in this period, whenever they were placed. Everything else: orders placed in
        this period, by current status.
      </p>
    </section>
  )
}
