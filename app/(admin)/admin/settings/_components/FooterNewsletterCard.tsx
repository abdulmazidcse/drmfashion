"use client"

import { Mail } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import CollapsibleCard from "./CollapsibleCard"
import { useSettingsForm } from "./SettingsFormContext"

/**
 * The newsletter card at the top of the storefront footer
 * (components/FooterSignature.tsx). Lives on the Promo Popup tab because it is
 * the other email-capture entry point and hands out the same code — the one set
 * in "Promo Code" above.
 */
export default function FooterNewsletterCard() {
  const {
    footerNewsletterEnabled,
    setFooterNewsletterEnabled,
    footerNewsletterEyebrow,
    setFooterNewsletterEyebrow,
    footerNewsletterHeading,
    setFooterNewsletterHeading,
    footerNewsletterText,
    setFooterNewsletterText,
    footerNewsletterNote,
    setFooterNewsletterNote,
    promoPopupCode,
    promoPopupEnabled,
    fieldLabel,
    helpText,
  } = useSettingsForm()

  const isOn = footerNewsletterEnabled !== "false"

  return (
    <CollapsibleCard
      title="Footer Newsletter"
      description="The email sign-up card shown at the top of the footer on every page."
      icon={Mail}
      action={
        <div className="flex items-center gap-3">
          <Badge variant={isOn ? "default" : "secondary"}>{isOn ? "Visible" : "Hidden"}</Badge>
          <button
            type="button"
            aria-label={isOn ? "Hide footer newsletter" : "Show footer newsletter"}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isOn ? "bg-primary" : "bg-muted-foreground/30"}`}
            onClick={() => setFooterNewsletterEnabled(isOn ? "false" : "true")}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${isOn ? "translate-x-6" : "translate-x-1"}`} />
          </button>
        </div>
      }
    >
      <div className={`space-y-6 transition-all ${isOn ? "" : "opacity-50 pointer-events-none"}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <Label className={fieldLabel}>Small Title (Top)</Label>
            <Input
              type="text"
              value={footerNewsletterEyebrow}
              onChange={(e) => setFooterNewsletterEyebrow(e.target.value)}
              placeholder="Stay in the loop"
            />
          </div>
          <div className="space-y-3">
            <Label className={fieldLabel}>Heading</Label>
            <Input
              type="text"
              value={footerNewsletterHeading}
              onChange={(e) => setFooterNewsletterHeading(e.target.value)}
              placeholder="Get 15% off your first order."
            />
          </div>
        </div>

        <div className="space-y-3">
          <Label className={fieldLabel}>Description</Label>
          <Textarea
            value={footerNewsletterText}
            onChange={(e) => setFooterNewsletterText(e.target.value)}
            rows={2}
            placeholder="Early access to drops, restock alerts and fit guides. One email a week, unsubscribe whenever."
          />
        </div>

        <div className="space-y-3">
          <Label className={fieldLabel}>Note Under the Email Box</Label>
          <Input
            type="text"
            value={footerNewsletterNote}
            onChange={(e) => setFooterNewsletterNote(e.target.value)}
            placeholder="No spam, ever. We never share your details."
          />
          <p className={helpText}>
            * Any field left empty is simply not shown.{" "}
            {promoPopupEnabled !== "false" && promoPopupCode
              ? `After sign-up the visitor gets the Promo Code set above (${promoPopupCode}) — keep the discount in the heading the same as that code's.`
              : "The Promo Popup is off, so sign-ups get no code — don't promise a discount in the heading."}
          </p>
        </div>

        {/* PREVIEW */}
        <div className="border rounded-xl bg-muted/30 p-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Preview</p>
          {footerNewsletterEyebrow && (
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-700">{footerNewsletterEyebrow}</p>
          )}
          {footerNewsletterHeading && (
            <p className="text-2xl font-extrabold text-foreground leading-tight mt-2">{footerNewsletterHeading}</p>
          )}
          {footerNewsletterText && <p className="text-sm text-muted-foreground mt-2">{footerNewsletterText}</p>}
          <div className="mt-4 flex gap-2 max-w-md">
            <div className="flex-1 rounded-full border bg-background px-4 py-2 text-sm text-muted-foreground">
              Enter your email address
            </div>
            <div className="rounded-full bg-amber-700 px-4 py-2 text-sm font-semibold text-white">Subscribe</div>
          </div>
          {footerNewsletterNote && <p className="text-xs text-muted-foreground mt-2">{footerNewsletterNote}</p>}
        </div>
      </div>
    </CollapsibleCard>
  )
}
