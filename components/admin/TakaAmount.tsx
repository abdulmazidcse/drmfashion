"use client"

import { useState } from "react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { formatTakaFull, formatTakaShort } from "@/lib/takaFormat"
import { getSymbolForCurrencyCode, useCurrency } from "@/providers/CurrencyProvider"
import { useSettings } from "@/providers/SettingsProvider"

/** Exact amount with the store currency's symbol from settings, e.g. "Tk 2,55,300/=". */
export function useFormatTakaFull() {
  const { baseCurrency } = useCurrency()
  const { settings } = useSettings()
  // With no currency configured the provider falls back to USD; this store trades in taka.
  const symbol = settings.supported_currencies ? baseCurrency.symbol : getSymbolForCurrencyCode("BDT")
  return (value: number) => formatTakaFull(value, symbol)
}

/**
 * Short amount ("2 lac 55.3k"); the exact one shows on hover or keyboard focus,
 * and on tap for touch screens. Set `inLink` inside a link, where a nested
 * button is not allowed: hover still works and a tap follows the link.
 */
export default function TakaAmount({
  value,
  onClick,
  inLink = false,
}: {
  value: number
  onClick?: () => void
  inLink?: boolean
}) {
  const [open, setOpen] = useState(false)
  const full = useFormatTakaFull()(value)
  const short = formatTakaShort(value)
  return (
    <TooltipProvider>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          {inLink ? (
            <span>{short}</span>
          ) : (
            <button
              type="button"
              aria-label={full}
              // Radix closes a tooltip on click, which would leave touch users no way to open it.
              onClick={(e) => {
                e.preventDefault()
                setOpen(true)
                onClick?.()
              }}
              className="cursor-help text-left"
            >
              {short}
            </button>
          )}
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={4} className="font-mono text-sm">
          {full}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
