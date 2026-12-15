import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminPayload } from "@/lib/auth"
import { getProductStats } from "@/lib/productStats"

export const dynamic = "force-dynamic"

/** Separate from the main dashboard route: these totals do not depend on the chosen period. */
export async function GET(req: NextRequest) {
  try {
    await getAdminPayload(req)
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  try {
    return NextResponse.json(await getProductStats(prisma))
  } catch (error) {
    console.error("[ADMIN_DASHBOARD_PRODUCTS_ERROR]", error)
    return NextResponse.json({ message: "Failed to load product totals." }, { status: 500 })
  }
}
