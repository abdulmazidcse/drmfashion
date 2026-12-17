import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminPayload } from "@/lib/auth"
import { getOrderStats } from "@/lib/orderStats"

export const dynamic = "force-dynamic"

/**
 * `from` (inclusive) and `to` (exclusive) are full ISO instants rather than
 * calendar dates: only the browser knows when the admin's own day starts.
 * Leave both out for every order, of any date.
 */
export async function GET(req: NextRequest) {
  try {
    await getAdminPayload(req)
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const rawFrom = searchParams.get("from")
  const rawTo = searchParams.get("to")
  // Neither given: all orders, of any date.
  const allTime = !rawFrom && !rawTo
  const from = new Date(rawFrom ?? "")
  const to = new Date(rawTo ?? "")
  if (!allTime && (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from >= to)) {
    return NextResponse.json({ message: "Give a valid 'from' and 'to', or neither for all orders." }, { status: 400 })
  }

  try {
    return NextResponse.json(allTime ? await getOrderStats(prisma, null, null) : await getOrderStats(prisma, from, to))
  } catch (error) {
    console.error("[ADMIN_ORDER_STATS_ERROR]", error)
    return NextResponse.json({ message: "Failed to load order statistics." }, { status: 500 })
  }
}
