import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { nav, site } from "@/config/site";
import {
  emailConfigured,
  emailHref,
  whatsappConfigured,
  whatsappHref,
} from "@/lib/contact";
import { FooterInteractiveActions } from "./FooterInteractiveActions";

export function Footer({ latestTag }: { latestTag?: string }) {
  const year = new Date().getFullYear();

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    description:
      site.description ||
      "Presentation software, slide backgrounds, motion loops, and lower thirds for church services, events, and livestreams.",
    ...(site.url ? { url: site.url } : {}),
    ...(site.company
      ? {
          parentOrganization: {
            "@type": "Organization",
            name: site.company,
          },
        }
      : {}),
  };

  return (
    <footer
      aria-label="Site footer"
      className="relative overflow-hidden border-t border-line bg-surface2 text-muted"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />

      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-0 h-56 w-[640px] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500/10 via-fuchsia-500/10 to-cyan-500/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        {/* Brand & Everyday Search Summary */}
        <div>
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 text-base font-semibold text-fg transition-opacity hover:opacity-90"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line/70 bg-surface transition-transform duration-200 group-hover:scale-105">
              <Image
                src="/logo.png"
                alt={`${site.name} logo`}
                width={24}
                height={24}
                className="h-6 w-6 object-contain"
              />
            </span>
            <span>{site.name}</span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            {site.description} Presentation slides, church worship backgrounds,
            motion loops, and livestream lower thirds built for smooth live
            events.
          </p>

          {site.tagline && (
            <p className="mt-3 text-sm font-medium text-fg">{site.tagline}</p>
          )}

          <FooterInteractiveActions
            emailConfigured={emailConfigured}
            emailHref={emailHref}
            whatsappConfigured={whatsappConfigured}
            whatsappHref={whatsappHref}
          />
        </div>

        {/* Primary Product & Media Navigation */}
        <nav aria-label="Product and media links">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-fg">
            Product &amp; Media
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {nav.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="group inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-1 hover:text-fg focus-visible:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    size={13}
                    className="opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Releases, Guides & Legal */}
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-fg">
            Downloads &amp; Policies
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link
                href="/releases"
                className="group inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-1 hover:text-fg"
              >
                <span>App releases &amp; installers</span>
              </Link>
            </li>
            {latestTag && (
              <li>
                <Link
                  href={`/releases/${encodeURIComponent(latestTag)}`}
                  className="group inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-1 hover:text-fg"
                >
                  <span>Latest version ({latestTag})</span>
                </Link>
              </li>
            )}
            <li>
              <Link
                href="/how-it-works/edit-theme"
                className="group inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-1 hover:text-fg"
              >
                <span>Slide &amp; background guide</span>
              </Link>
            </li>
            <li>
              <Link
                href="/privacy-policy"
                className="group inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-1 hover:text-fg"
              >
                <span>Privacy Policy</span>
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="group inline-flex items-center gap-1 transition-all duration-200 hover:translate-x-1 hover:text-fg"
              >
                <span>Terms of Use</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative z-10 border-t border-line py-5 px-5 text-center text-xs text-muted">
        © {year} {site.name} · Built by {site.company}
      </div>
    </footer>
  );
}