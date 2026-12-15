import { Ban, CheckCircle2, Clock, Package, Truck, type LucideIcon } from "lucide-react"
import type { OrderStats } from "@/lib/orderStats"

/** Pipeline stages as drawn on the dashboard and the orders page. `color` fills the icon tile and the bar. */
export const ORDER_STAGES: { status: keyof OrderStats["byStatus"]; label: string; icon: LucideIcon; color: string }[] = [
  { status: "PENDING", label: "Pending", icon: Clock, color: "bg-amber-500" },
  { status: "PROCESSING", label: "Processing", icon: Package, color: "bg-indigo-500" },
  { status: "SHIPPED", label: "Shipped", icon: Truck, color: "bg-sky-500" },
  { status: "DELIVERED", label: "Delivered", icon: CheckCircle2, color: "bg-emerald-500" },
  { status: "CANCELLED", label: "Cancelled", icon: Ban, color: "bg-rose-500" },
]

/**
 * Sum over the listed stages: what each stage's share is measured against. Not
 * `stats.total`, because "Delivered" can hold orders placed before the period
 * and could then pass 100%.
 */
export function stagesTotal(stats: OrderStats, kind: "count" | "amount") {
  return ORDER_STAGES.reduce((sum, s) => sum + stats.byStatus[s.status][kind], 0)
}
