import type { Metadata } from "next";
import Link from "next/link";
import { FaqSearch } from "@/components/FaqSearch";
import { SupportMotion } from "@/components/SupportMotion";
import { site } from "@/config/site";
import { limitations } from "@/content/limits";
import {
  emailConfigured,
  emailHref,
  whatsappConfigured,
  whatsappHref,
} from "@/lib/contact";

export const metadata: Metadata = {
  title: "Support",
  description: "Help, guides and FAQs for KelzStudio.",
  ...(site.url ? { alternates: { canonical: "/support" } } : {}),
  openGraph: {
    title: "Support — KelzStudio",
    description: "Help, guides and FAQs for KelzStudio.",
    type: "website",
  },
};

export default function Support() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "KelzStudio Support",
    description: "Help, guides and FAQs for KelzStudio.",
    ...(site.url ? { url: `${site.url}/support` } : {}),
  };

  return (
    <main className="relative overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SupportMotion />

      {/* Ambient colorful glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500/15 via-fuchsia-500/15 to-cyan-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-3xl px-5 pb-24 pt-32">
        <header data-sup-anim>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1 text-xs font-medium text-muted backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-gradient-to-r from-amber-400 via-fuchsia-500 to-cyan-400" />
            Help Center
          </span>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            Support
          </h1>

          <p className="mt-4 text-base leading-relaxed text-muted">
            Find answers, or start with the guides.
          </p>
        </header>

        {/* Quick Entry Cards */}
        <section
          aria-label="Quick start links"
          data-sup-anim
          className="mt-8 grid gap-4 sm:grid-cols-2"
        >
          <Link
            href="/how-it-works"
            className="group relative overflow-hidden rounded-2xl border border-line bg-surface/80 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-fuchsia-500/40 hover:bg-surface hover:shadow-lg"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-fuchsia-500/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div>
                <b className="block font-semibold text-fg transition-colors group-hover:text-fuchsia-600 dark:group-hover:text-fuchsia-400">
                  Getting started
                </b>
                <p className="mt-1 text-sm text-muted">
                  Step-by-step guides for every feature.
                </p>
              </div>
              <span
                aria-hidden="true"
                className="text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-fg"
              >
                →
              </span>
            </div>
          </Link>

          <Link
            href="/download"
            className="group relative overflow-hidden rounded-2xl border border-line bg-surface/80 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:bg-surface hover:shadow-lg"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div>
                <b className="block font-semibold text-fg transition-colors group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                  Installation
                </b>
                <p className="mt-1 text-sm text-muted">
                  Downloads and release notes.
                </p>
              </div>
              <span
                aria-hidden="true"
                className="text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-fg"
              >
                →
              </span>
            </div>
          </Link>
        </section>

        {/* FAQ Section */}
        <section aria-labelledby="faq-heading" data-sup-anim className="mt-12">
          <h2 id="faq-heading" className="mb-4 font-semibold text-fg">
            Frequently asked questions
          </h2>
          <div className="rounded-2xl border border-line/80 bg-surface/60 p-4 sm:p-5">
            <FaqSearch />
          </div>
        </section>

        {/* Known Limitations */}
        <section
          aria-labelledby="limitations-heading"
          data-sup-anim
          className="mt-12"
        >
          <h2 id="limitations-heading" className="font-semibold text-fg">
            Known limitations
          </h2>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/80">
            {limitations.map((l) => (
              <li
                key={l.title}
                className="p-4 transition-colors duration-200 hover:bg-surface2/50"
              >
                <b className="font-semibold text-fg">{l.title}.</b>{" "}
                <span className="text-sm leading-relaxed text-muted">
                  {l.text}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Contact Section */}
        <section aria-labelledby="contact-heading" data-sup-anim className="mt-12">
          <h2 id="contact-heading" className="font-semibold text-fg">
            Contact us
          </h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {whatsappConfigured && (
              <a
                className="btn-primary transition-transform duration-200 hover:-translate-y-0.5"
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat on WhatsApp
              </a>
            )}
            {emailConfigured && (
              <a
                className="btn-ghost transition-transform duration-200 hover:-translate-y-0.5"
                href={emailHref}
              >
                Email support
              </a>
            )}
            {site.issuesUrl && (
              <a
                className="btn-ghost transition-transform duration-200 hover:-translate-y-0.5"
                href={site.issuesUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Report an issue
              </a>
            )}
          </div>
          {!whatsappConfigured && !emailConfigured && !site.issuesUrl && (
            <p className="mt-2 text-sm text-muted">
              Official support contact details have not been published yet.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}