/**
 * South Asian short form: 1856 → "1.8k", 302300 → "3 lac 2.3k",
 * 12500000 → "1 cr 25 lac". Digits past the last unit are dropped, not rounded,
 * so a card never shows more than the real figure; pair it with
 * `formatTakaFull` for the exact value.
 */
export function formatTakaShort(value: number): string {
  if (value < 0) return `-${formatTakaShort(-value)}`
  if (value < 1000) return value.toLocaleString("en-IN", { maximumFractionDigits: 2 })

  const whole = Math.floor(value)
  const crore = Math.floor(whole / 10_000_000)
  const lac = Math.floor((whole % 10_000_000) / 100_000)
  const thousand = Math.floor((whole % 100_000) / 100) / 10

  const parts: string[] = []
  if (crore) parts.push(`${crore.toLocaleString("en-IN")} cr`)
  if (lac) parts.push(`${lac} lac`)
  if (thousand && !crore) parts.push(`${thousand}k`)
  return parts.join(" ")
}

/** Exact value with lac/crore grouping: 255300 → "Tk 2,55,300/=". */
export function formatTakaFull(value: number, symbol: string): string {
  const digits = value.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })
  return `${symbol} ${digits}/=`
}
