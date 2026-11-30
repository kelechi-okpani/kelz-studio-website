import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ShieldCheck, Sparkles } from "lucide-react";
import { BibleStore } from "@/components/media/BibleStore";
import { bibles } from "@/content/bibles";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Bible Plugins & Digital Bible Translations — KelzStudio",
  description:
    "Download free or standard Bible plugins for church slides, scripture display, and live services. Import digital Bible translations into KelzStudio in seconds.",
  keywords: [
    "Bible plugins",
    "digital Bible translations",
    "Bible for church slides",
    "scripture display software",
    "import Bible into presentation app",
    "church scripture projection",
    "worship Bible translations",
    "KelzStudio Bible plugins",
  ],
  ...(site.url ? { alternates: { canonical: "/media/bible" } } : {}),
  openGraph: {
    title: "Bible Plugins & Digital Bible Translations — KelzStudio",
    description:
      "Search and install digital Bible translations for scripture slides, worship services, and live presentations.",
    type: "website",
  },
};

export default function BiblePlugins() {
  // Only send what the browser needs. The file location never leaves the server.
  const list = bibles.map(
    ({ code, slug, name, language, priceUsd, copyright }) => ({
      code,
      slug,
      name,
      language,
      priceUsd,
      copyright,
    })
  );

  const catalogJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "KelzStudio Bible Plugins & Scripture Translations",
    description:
      "Free and standard digital Bible translations for church slides, scripture display, and live presentations.",
    keywords:
      "Bible plugins, digital Bible translations, church slide scriptures, scripture projection",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: list.length,
      itemListElement: list.map((b, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `${b.code} — ${b.name}`,
        description: `${b.language} digital Bible plugin for scripture projection.`,
      })),
    },
  };

  return (
    <main className="relative overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd) }}
      />

      {/* Soft ambient accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-80 w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-sky-500/15 via-indigo-500/15 to-amber-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-6xl px-5 pb-28 pt-8 md:pt-12">
        {/* Header with smooth mount motion */}
        <header className="animate-[fadeIn_0.45s_ease-out]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/85 px-3 py-1 text-xs font-medium text-muted backdrop-blur-sm">
            <BookOpen size={13} className="text-brand dark:text-glow" />
            <span>Scripture Library &amp; Translations</span>
          </span>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg md:text-5xl">
            Add Digital{" "}
            <span className="bg-gradient-to-r from-sky-500 via-brand to-amber-500 bg-clip-text text-transparent">
              Bible Plugins
            </span>{" "}
            for Your Slides
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
            Search Bible translations for worship services, sermon scriptures,
            and live slides. Add any plugin to your Scriptures library using{" "}
            <strong className="font-medium text-fg">Import Bible(s)</strong>{" "}
            and display verses smoothly on screen.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/how-it-works/scriptures"
              className="group inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/90 px-3.5 py-2 text-xs font-medium text-fg transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:bg-surface active:scale-[0.98]"
            >
              <Sparkles size={13} className="text-brand dark:text-glow" />
              <span>How to install a Bible plugin</span>
              <ArrowRight
                size={13}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>

            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck size={14} className="text-sky-500 dark:text-sky-400" />
              <span>Free plugins download right away · Standard unlocks via Paystack</span>
            </span>
          </div>
        </header>

        {/* Interactive Store */}
        <div className="mt-10 animate-[fadeIn_0.6s_ease-out]">
          <BibleStore bibles={list} />
        </div>

        {/* Checkout & Download Note */}
        <footer className="mt-12 rounded-2xl border border-line/80 bg-surface/60 p-4 text-xs leading-relaxed text-muted transition-colors hover:border-line">
          <p>
            Payments are processed securely by Paystack. Once payment goes
            through, you can download your Bible plugin directly from the
            confirmation page. Each standard purchase includes one download.
          </p>
        </footer>
      </div>
    </main>
  );
}