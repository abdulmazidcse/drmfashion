import type { Prisma } from "@prisma/client"

export type ProductStats = {
  products: number
  brands: number
  categories: number
  variants: number
  inStockVariants: number
  totalStock: number
  stockValue: number
}

/**
 * Catalogue totals, added up by Postgres in one round trip. Same rules as the
 * Inventory page so both show the same figures: deleted rows and gift cards are
 * left out, and stock is valued at the product's base price.
 */
export async function getProductStats(db: Pick<Prisma.TransactionClient, "$queryRaw">): Promise<ProductStats> {
  const [row] = await db.$queryRaw<ProductStats[]>`
    WITH live AS (
      SELECT p."id", p."basePrice"
      FROM "Product" p
      JOIN "Category" c ON c."id" = p."categoryId"
      WHERE p."deletedAt" IS NULL AND c."slug" <> 'gift-cards'
    )
    SELECT
      (SELECT COUNT(*) FROM live)::int AS "products",
      (SELECT COUNT(*) FROM "Brand")::int AS "brands",
      (SELECT COUNT(*) FROM "Category" WHERE "deletedAt" IS NULL AND "slug" <> 'gift-cards')::int AS "categories",
      COUNT(*)::int AS "variants",
      (COUNT(*) FILTER (WHERE v."stock" > 0))::int AS "inStockVariants",
      COALESCE(SUM(v."stock"), 0)::float8 AS "totalStock",
      COALESCE(SUM(v."stock" * live."basePrice"), 0)::float8 AS "stockValue"
    FROM "ProductVariant" v
    JOIN live ON live."id" = v."productId"
    WHERE v."deletedAt" IS NULL
  `
  return row
}
