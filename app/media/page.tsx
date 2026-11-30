import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Image as ImageIcon,
  Palette,
  Sparkles,
} from "lucide-react";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Media Resources — Bible Plugins, Themes & Backgrounds",
  description:
    "Bible translations, themes and background images for KelzStudio.",
  ...(site.url ? { alternates: { canonical: "/media" } } : {}),
  openGraph: {
    title: "Media Resources — KelzStudio",
    description:
      "Bible translations, themes and background images for KelzStudio.",
    type: "website",
  },
};

const items = [
  {
    href: "/media/bible",
    icon: BookOpen,
    label: "Scriptures",
    badge: "Free & Premium",
    title: "Bible Plugins",
    text: "Search translations and add them to your Scriptures library. Free translations download instantly; premium ones are unlocked after payment.",
    meta: "Instant sync",
    gradient: "from-amber-500/15 via-orange-500/5 to-transparent",
    iconBox:
      "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400",
    badgeStyle:
      "bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
    hoverBorder: "hover:border-amber-500/50",
    ctaColor: "text-amber-600 dark:text-amber-400",
    pillHover:
      "hover:border-amber-500/50 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300",
  },

  {
    href: "/media/backgrounds",
    icon: ImageIcon,
    label: "Backgrounds",
    badge: "Images & Loops",
    title: "Background images",
    text: "Images and videos to use behind your slides, added through the Media library.",
    meta: "Media library",
    gradient: "from-cyan-500/15 via-blue-500/5 to-transparent",
    iconBox:
      "bg-cyan-500/15 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-400",
    badgeStyle:
      "bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300",
    hoverBorder: "hover:border-cyan-500/50",
    ctaColor: "text-cyan-600 dark:text-cyan-400",
    pillHover:
      "hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:text-cyan-700 dark:hover:text-cyan-300",
  },
];

export default function MediaHome() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Media resources",
    description:
      "Extra content for KelzStudio: Bible translations, themes and backgrounds.",
    hasPart: items.map((item) => ({
      "@type": "WebPage",
      name: item.title,
      description: item.text,
      url: site.url ? `${site.url}${item.href}` : item.href,
    })),
  };

  return (
    <main className="relative overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Ambient colorful glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[780px] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500/15 via-fuchsia-500/15 to-cyan-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-6xl px-5 pb-28 pt-8">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-1.5 text-xs font-medium text-muted"
        >
          <Link href="/" className="transition-colors hover:text-fg">
            Home
          </Link>
          <ChevronRight size={14} className="opacity-60" />
          <span className="text-fg">Media</span>
        </nav>

        {/* Page Header */}
        <header>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 text-xs font-medium text-muted backdrop-blur-sm">
            <Sparkles size={13} className="text-fuchsia-500" />
            KelzStudio Add-ons
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg md:text-5xl">
            Media{" "}
            <span className="bg-gradient-to-r from-amber-500 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent">
              resources
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-muted">
            Extra content for KelzStudio: Bible translations, themes and
            backgrounds.
          </p>

          {/* Quick-Jump Section Navigation Bar */}
          <nav
            aria-label="Media sections"
            className="mt-6 flex flex-wrap items-center gap-2.5"
          >
            {items.map((item) => (
              <Link
                key={`pill-${item.href}`}
                href={item.href}
                className={`inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-fg transition-all duration-200 hover:-translate-y-0.5 ${item.pillHover}`}
              >
                <item.icon size={15} className={item.ctaColor} />
                <span>{item.title}</span>
              </Link>
            ))}
          </nav>
        </header>

        {/* Main 3 Navigation Boxes */}
        <section
          aria-label="Resource categories"
          className="mt-10 grid gap-5 md:grid-cols-3"
        >
          {items.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgb(var(--shadow)/.45)] ${i.hoverBorder}`}
            >
              {/* Subtle colorful hover gradient */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${i.gradient} opacity-50 transition-opacity duration-300 group-hover:opacity-100`}
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${i.iconBox}`}
                  >
                    <i.icon size={24} />
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${i.badgeStyle}`}
                  >
                    {i.badge}
                  </span>
                </div>

                <h2 className="mt-5 text-lg font-semibold text-fg">
                  {i.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {i.text}
                </p>
              </div>

              <div className="relative z-10 mt-6 flex items-center justify-between border-t border-line/60 pt-4">
                <span className="text-xs font-medium text-muted">{i.meta}</span>
                <span
                  className={`inline-flex items-center gap-1.5 text-sm font-medium ${i.ctaColor}`}
                >
                  Open
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}