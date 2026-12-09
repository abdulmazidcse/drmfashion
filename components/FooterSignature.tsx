"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import FooterEmailSignup from "./FooterEmailSignup";
import FooterSocialIcons from "./FooterSocialIcons";
import { useSettings } from "@/providers/SettingsProvider";
import { CONTACT_PAGE_SETTING_KEY, parseContactPage } from "@/lib/contactPage";

interface Category {
  id: string;
  name: string;
  slug: string;
}

/**
 * Signature — the footer for the copper/aqua storefront.
 *
 * Two blocks on the cream ground: the newsletter as its own rounded card, then
 * a white slab holding the brand column and four link columns.
 *
 * The signup lives here rather than in a section of its own on the homepage.
 * In the reference it is the last card before the footer, and putting it inside
 * <footer> renders identically — a card on cream, directly above the slab —
 * while keeping it on every page instead of the homepage alone, which is where
 * the Open Grid footer already had it.
 *
 * Presentational only: <Footer> resolves the categories and renders the support
 * bubble, so switching designs never touches data fetching.
 */
export default function FooterSignature({ categories }: { categories: Category[] }) {
  const { storeName, settings } = useSettings();
  const year = new Date().getFullYear();

  const logoSrc = settings["brand_logo_url"] || "/logo.svg";
  const logoIsSvg = /\.svg(\?|$)/i.test(logoSrc);

  // Office address + map link, shared with the Contact page and edited in
  // Admin → Settings → Brand → Contact Page.
  const contact = parseContactPage(settings[CONTACT_PAGE_SETTING_KEY], { legacy: settings });

  const tagline =
    settings["brand_slogan"]?.trim() ||
    `Tailored apparel for tall frames, from ${storeName}.`;

  // Newsletter card copy — Admin → Settings → Promo Popup → Footer Newsletter.
  // A key that was never saved falls back to the original copy; one saved
  // empty hides that line, so the admin can drop the note or the eyebrow.
  const nl = (key: string, fallback: string) => (settings[key] ?? fallback).trim();
  const newsletter = {
    show: settings["footer_newsletter_enabled"] !== "false",
    eyebrow: nl("footer_newsletter_eyebrow", "Stay in the loop"),
    heading: nl("footer_newsletter_heading", "Get 15% off your first order."),
    text: nl(
      "footer_newsletter_text",
      "Early access to drops, restock alerts and fit guides. One email a week, unsubscribe whenever."
    ),
    note: nl("footer_newsletter_note", "No spam, ever. We never share your details."),
  };

  // As data so the four columns stay one map rather than four near-identical
  // blocks. "Shop" is the only one that depends on the database.
  const columns = [
    {
      title: "Shop",
      links: [
        ...categories.slice(0, 4).map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
        { href: "/shop", label: "All Products" },
      ],
    },
    {
      title: "Support",
      links: [
        { href: "/pages/help-center", label: "Help Centre" },
        { href: "/track-order", label: "Track Order" },
        { href: "/pages/returns-exchanges", label: "Returns" },
        { href: "/pages/size-charts", label: "Size Charts" },
      ],
    },
    {
      title: "Company",
      links: [
        { href: "/pages/about-us", label: "About Us" },
        { href: "/journal", label: "Journal" },
        { href: "/pages/contact-support", label: "Contact" },
        { href: "/reviews", label: "Reviews" },
      ],
    },
    {
      title: "Legal",
      links: [
        { href: "/pages/privacy-policy", label: "Privacy" },
        { href: "/pages/terms-of-use", label: "Terms" },
        { href: "/pages/shipping-policy", label: "Shipping" },
        { href: "/pages/accessibility-statement", label: "Accessibility" },
      ],
    },
  ];

  return (
    <>
      {/* ── Newsletter card ── */}
      {newsletter.show && (
        <section className="bg-sig-cream pb-[70px] pt-2">
          <div className="sig-wrap">
            <div className="grid items-center gap-11 rounded-[26px] border border-sig-line bg-sig-card p-7 shadow-sig sm:p-14 lg:grid-cols-2 lg:rounded-sig-lg">
              <div>
                {newsletter.eyebrow && (
                  <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-sig-copper-600">
                    {newsletter.eyebrow}
                  </span>
                )}
                {newsletter.heading && (
                  <h2 className="my-3 text-[28px] font-extrabold leading-[1.12] tracking-[-0.03em] text-sig-ink sm:text-[34px]">
                    {newsletter.heading}
                  </h2>
                )}
                {newsletter.text && (
                  <p className="text-[15px] leading-[1.7] text-sig-soft">{newsletter.text}</p>
                )}
              </div>

              <div>
                <FooterEmailSignup variant="signature" />
                {newsletter.note && (
                  <small className="mt-3.5 block text-[12.5px] text-sig-soft/80">{newsletter.note}</small>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Link slab ── */}
      <footer className="relative z-10 border-t border-sig-line bg-sig-card pb-6 pt-14">
        <div className="sig-wrap">
          {/* Two columns from the narrowest screen up, ruled rather than
              guttered, so the four lists read as a block instead of as one
              column of links long enough to need its own scroll. The gutters
              come back at lg, where the row opens out to brand + four. */}
          <div className="grid grid-cols-2 lg:grid-cols-[1.5fr_repeat(4,1fr)] lg:gap-9">
            {/* Full width above the ruled pairs, closed by a rule of its own so
                the block below reads as a table rather than as loose columns.
                Its own cell, and no rule, again at lg. */}
            <div className="col-span-2 border-b border-sig-line pb-9 lg:col-span-1 lg:border-0 lg:pb-0">
              <Link href="/" className="inline-block transition-opacity hover:opacity-90">
                <Image
                  src={logoSrc}
                  alt={storeName}
                  width={144}
                  height={48}
                  className="h-11 w-auto max-w-[9rem] object-contain"
                  unoptimized={logoIsSvg}
                />
              </Link>
              <p className="mt-[18px] max-w-[32ch] text-sm leading-[1.75] text-sig-soft">
                {tagline}
              </p>
              {contact.address && (
                <a
                  href={contact.mapUrl || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex max-w-[32ch] items-start gap-2 text-sm leading-[1.6] text-sig-soft transition-colors hover:text-sig-copper-700"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sig-copper-600" />
                  <span>{contact.address}</span>
                </a>
              )}
              <div className="mt-5">
                <FooterSocialIcons variant="signature" />
              </div>
            </div>

            {columns.map((col, i) => (
              <div
                key={col.title}
                // Rules are drawn per cell rather than with `divide-*`, which
                // follows DOM order and cannot tell the end of a row from the
                // middle of one. Index 0 and 2 carry the vertical rule, 0 and 1
                // the horizontal one under the first pair; lg clears all of it.
                className={[
                  "py-7 lg:py-0",
                  i % 2 === 0 ? "border-r border-sig-line pr-5" : "pl-5",
                  i < 2 ? "border-b border-sig-line" : "",
                  "lg:border-0 lg:px-0",
                ].join(" ")}
              >
                <h6 className="mb-4 text-xs font-extrabold uppercase tracking-[0.13em] text-sig-ink">
                  {col.title}
                </h6>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-sig-soft transition-colors hover:text-sig-copper-700"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Copyright left, credit centred. Three tracks rather than a flex
              row: the outer two are equal fractions, so the middle one sits on
              the footer's centre line however long the copyright runs — with
              `justify-between` the credit would sit at the right edge, and with
              a two-cell grid it would be centred on the leftover space rather
              than on the footer. Below sm it stacks, both lines centred. */}
          <div className="mt-8 grid gap-3 border-t border-sig-line pt-5.5 text-center text-[13px] text-sig-soft sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:text-left lg:mt-11">
            <span>
              &copy; {year} {storeName}. All rights reserved.
            </span>
            <span className="sm:text-center">
              Developed by{" "}
              <a
                href="https://zayantit.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sig-copper-700 underline decoration-sig-copper-200 underline-offset-4 transition-colors hover:decoration-sig-copper-700"
              >
                Zayant IT
              </a>
            </span>
            {/* Mirrors the copyright's track so the middle one really is centred. */}
            <span aria-hidden="true" className="hidden sm:block" />
          </div>
        </div>
      </footer>
    </>
  );
}
