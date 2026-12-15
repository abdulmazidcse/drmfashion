"use client"

import TakaAmount from "@/components/admin/TakaAmount"
import { Card } from "@/components/ui/card"
import { CardLink, percent, ProgressRow, RatePill } from "@/components/admin/dashboard/CardParts"
import { ORDER_STAGES, stagesTotal } from "@/components/admin/orderStages"
import type { OrderStats } from "@/lib/orderStats"
import { cn } from "@/lib/utils"

export default function OrderPipelineCard({ stats }: { stats: OrderStats }) {
  const { total, byStatus } = stats
  const listed = stagesTotal(stats, "count")

  const amounts = [
    { label: "Order amount", dot: "bg-sky-500", value: total.amount, note: `${total.count.toLocaleString()} orders placed` },
    {
      label: "Delivered amount",
      dot: "bg-emerald-500",
      value: byStatus.DELIVERED.amount,
      note: `${byStatus.DELIVERED.count.toLocaleString()} orders delivered`,
    },
  ]

  return (
    <Card className="gap-0 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold tracking-tight">Orders</h3>
        <RatePill label="Fulfilment Rate" value={percent(byStatus.DELIVERED.count, listed)} />
      </div>

      <div className="@container mt-3">
        <div className="grid gap-5 @sm:grid-cols-[2fr_3fr] @lg:grid-cols-2">
          <div className="min-w-0">
            <p className="text-3xl font-bold tracking-tight tabular-nums">{total.count.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">All orders placed</p>
            <div className="mt-4 space-y-3">
              {amounts.map((a) => (
                <div key={a.label} className="rounded-lg bg-muted/60 p-4 @sm:p-3 @lg:p-4">
                  <p className="flex items-center gap-2 text-sm">
                    <span className={cn("size-2.5 shrink-0 rounded-full", a.dot)} aria-hidden />
                    {a.label}
                  </p>
                  <p className="mt-1.5 break-words text-lg font-bold @sm:text-base @lg:text-lg tabular-nums"><TakaAmount value={a.value} /></p>
                  <p className="text-xs text-muted-foreground">{a.note}</p>
                </div>
              ))}
            </div>
          </div>

          <ul className="flex min-w-0 flex-col justify-between gap-4">
            {ORDER_STAGES.map(({ status, label, icon: Icon, color }) => (
              <li key={status} className="flex items-center gap-3">
                <span className={cn("shrink-0 rounded-md p-2 text-white", color)}>
                  <Icon className="size-4" aria-hidden />
                </span>
                <ProgressRow
                  label={label}
                  value={byStatus[status].count.toLocaleString()}
                  share={percent(byStatus[status].count, listed)}
                  bar={color}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-muted-foreground">
        Delivered: marked delivered in this period, whenever placed. Others: placed in this period, by current status.
      </p>
      <CardLink href="/admin/orders">View All Orders</CardLink>
    </Card>
  )
}
