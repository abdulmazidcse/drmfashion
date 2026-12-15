"use client"

import { useEffect, useState } from "react"
import TakaAmount from "@/components/admin/TakaAmount"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CardLink, percent, ProgressRow, RatePill } from "@/components/admin/dashboard/CardParts"
import api from "@/lib/axios"
import type { ProductStats } from "@/lib/productStats"
import { cn } from "@/lib/utils"

/** Catalogue totals as they are now. Loaded once: the dashboard's period does not affect them. */
export default function ProductInfoCard() {
  const [stats, setStats] = useState<ProductStats | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .get<ProductStats>("/admin/dashboard/products")
      .then((res) => {
        if (!cancelled) setStats(res.data)
      })
      .catch((err) => {
        console.error("Failed to load product totals:", err)
        if (!cancelled) setError(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (!stats) {
    return (
      <Card className="gap-4 p-5 sm:p-6">
        <h3 className="text-base font-semibold tracking-tight">Products</h3>
        {error ? (
          <p className="text-sm text-muted-foreground">Could not load product totals. Refresh to try again.</p>
        ) : (
          <>
            <Skeleton className="h-10 w-40" />
            <Skeleton className="min-h-48 flex-1" />
          </>
        )}
      </Card>
    )
  }

  const outOfStock = stats.variants - stats.inStockVariants
  const inStockShare = percent(stats.inStockVariants, stats.variants)
  const tiles = [
    { label: "Total Products", value: stats.products, className: "col-span-2 bg-muted" },
    { label: "Brands", value: stats.brands, className: "col-span-2" },
    { label: "Categories", value: stats.categories, className: "col-span-2" },
    { label: "Total Variants", value: stats.variants, className: "col-span-3" },
    { label: "Total Stock", value: stats.totalStock, className: "col-span-3" },
  ]

  return (
    <Card className="gap-0 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold tracking-tight">Products</h3>
        <RatePill label="In Stock" value={inStockShare} />
      </div>

      <p className="mt-3 break-words text-2xl sm:text-3xl font-bold tracking-tight tabular-nums"><TakaAmount value={stats.stockValue} /></p>
      <p className="text-sm text-muted-foreground">Total stock value, at base price</p>

      <div className="mt-4 grid grid-cols-6 gap-2 sm:gap-3">
        {tiles.map((t) => (
          <div key={t.label} className={cn("min-w-0 rounded-lg bg-muted/60 px-2 py-3 sm:p-4", t.className)}>
            <p className="text-base font-bold tabular-nums sm:text-xl">{t.value.toLocaleString()}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <ProgressRow label="In stock" value={stats.inStockVariants.toLocaleString()} share={inStockShare} bar="bg-emerald-500" />
        <ProgressRow label="Out of stock" value={outOfStock.toLocaleString()} share={percent(outOfStock, stats.variants)} bar="bg-rose-500" />
      </div>

      <CardLink href="/admin/products">View All Products</CardLink>
    </Card>
  )
}
