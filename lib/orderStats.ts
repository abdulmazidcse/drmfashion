import type { Prisma } from "@prisma/client"
import { ORDER_STATUSES, type OrderStatusValue } from "@/lib/delivery"

export type OrderStat = { count: number; amount: number }
export type OrderStats = { total: OrderStat; byStatus: Record<OrderStatusValue, OrderStat> }

const round2 = (n: number) => Math.round(n * 100) / 100

/**
 * Order count and value for `[from, to)`. Amounts are in the store's base
 * currency, the unit `Order.totalAmount` is stored in.
 *
 * DELIVERED means delivered in the window, whenever the order was placed. The
 * total and every other status cover orders placed in the window, by the status
 * they have now, so the statuses do not add up to the total.
 *
 * With no window (`null`) every order counts, so the statuses do add up.
 */
export async function getOrderStats(
  db: Pick<Prisma.TransactionClient, "order">,
  from: Date | null,
  to: Date | null
): Promise<OrderStats> {
  const window = from && to ? { gte: from, lt: to } : null
  const [placed, delivered] = await Promise.all([
    db.order.groupBy({
      by: ["status"],
      where: window ? { createdAt: window } : {},
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
    db.order.aggregate({
      where: {
        status: "DELIVERED",
        // Counter sales are created already delivered, with no delivery date.
        // Same fallback as the dashboard's delivered sales.
        ...(window && { OR: [{ deliveredAt: window }, { deliveredAt: null, createdAt: window }] }),
      },
      _count: { _all: true },
      _sum: { totalAmount: true },
    }),
  ])

  const byStatus = Object.fromEntries(
    ORDER_STATUSES.map((status) => {
      const row = status === "DELIVERED" ? delivered : placed.find((r) => r.status === status)
      return [status, { count: row?._count._all ?? 0, amount: round2(row?._sum.totalAmount ?? 0) }]
    })
  ) as OrderStats["byStatus"]

  return {
    total: {
      count: placed.reduce((sum, r) => sum + r._count._all, 0),
      amount: round2(placed.reduce((sum, r) => sum + (r._sum.totalAmount ?? 0), 0)),
    },
    byStatus,
  }
}
