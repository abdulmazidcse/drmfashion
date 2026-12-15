import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminPayload } from "@/lib/auth"
import { getOrderStats } from "@/lib/orderStats"

export const dynamic = "force-dynamic"

/**
 * `from` (inclusive) and `to` (exclusive) are full ISO instants rather than
 * calendar dates: only the browser knows when the admin's own day starts.
 */
export async function GET(req: NextRequest) {
  try {
    await getAdminPayload(req)
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const from = new Date(searchParams.get("from") ?? "")
  const to = new Date(searchParams.get("to") ?? "")
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from >= to) {
    return NextResponse.json({ message: "A valid 'from' and 'to' are required." }, { status: 400 })
  }

  try {
    return NextResponse.json(await getOrderStats(prisma, from, to))
  } catch (error) {
    console.error("[ADMIN_ORDER_STATS_ERROR]", error)
    return NextResponse.json({ message: "Failed to load order statistics." }, { status: 500 })
  }
}
