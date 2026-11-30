import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import { tutorials } from "@/content/tutorials";
import { HowItWorksFilter } from "@/components/HowItWorksFilter";

export const metadata: Metadata = {
  title: "How It Works",
  description: "Step-by-step guides for using KelzStudio.",
  openGraph: {
    title: "How It Works — KelzStudio Guides",
    description: "Step-by-step guides for using KelzStudio.",
    type: "website",
  },
};

const categoryAccents = [
  {
    dot: "from-amber-400 to-orange-500",
    pill: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    hover: "hover:border-amber-500/40 hover:bg-amber-500/[0.03]",
  },
  {
    dot: "from-fuchsia-400 to-purple-500",
    pill: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
    hover: "hover:border-fuchsia-500/40 hover:bg-fuchsia-500/[0.03]",
  },
  {
    dot: "from-cyan-400 to-blue-500",
    pill: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    hover: "hover:border-cyan-500/40 hover:bg-cyan-500/[0.03]",
  },
  {
    dot: "from-emerald-400 to-teal-500",
    pill: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    hover: "hover:border-emerald-500/40 hover:bg-emerald-500/[0.03]",
  },
];

export default function HowItWorks() {
  const cats = [...new Set(tutorials.map((t) => t.category))];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "How It Works — KelzStudio",
    description: "Step-by-step guides for using KelzStudio.",
    numberOfItems: tutorials.length,
    hasPart: tutorials.map((t, index) => ({
      "@type": "HowTo",
      position: index + 1,
      name: t.title,
      description: t.intro,
      url: `/how-it-works/${t.slug}`,
      totalTime: `PT${t.minutes}M`,
    })),
  };

  return (
    <main className="relative overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500/15 via-fuchsia-500/15 to-cyan-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-4xl px-5 pb-24 pt-32">
        <header>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1 text-xs font-medium text-muted backdrop-blur-sm">
            <Sparkles size={13} className="text-fuchsia-500" />
            {tutorials.length} Step-by-Step Guides
          </span>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            How It{" "}
            <span className="bg-gradient-to-r from-amber-500 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent">
              Works
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-muted">
            Practical guides that follow the real KelzStudio interface.
          </p>

          <HowItWorksFilter categories={cats} />
        </header>

        {cats.map((c, catIdx) => {
          const accent = categoryAccents[catIdx % categoryAccents.length];
          const items = tutorials.filter((t) => t.category === c);

          return (
            <section
              key={c}
              data-guide-category={c}
              aria-labelledby={`cat-${c.toLowerCase().replace(/\s+/g, "-")}`}
              className="mt-12 scroll-mt-28"
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${accent.dot}`}
                />
                <h2
                  id={`cat-${c.toLowerCase().replace(/\s+/g, "-")}`}
                  className="text-sm font-semibold tracking-widest text-glow"
                >
                  {c.toUpperCase()}
                </h2>
              </div>

              <ul className="mt-4 space-y-2.5">
                {items.map((t) => (
                  <li
                    key={t.slug}
                    data-guide-item
                    className="transition-all duration-300"
                  >
                    <Link
                      href={`/how-it-works/${t.slug}`}
                      className={`group flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface/80 px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${accent.hover}`}
                    >
                      <div className="min-w-0">
                        <span className="block font-medium text-fg transition-colors group-hover:text-brand dark:group-hover:text-glow">
                          {t.title}
                        </span>
                        <span className="mt-0.5 line-clamp-1 block text-xs text-muted">
                          {t.intro}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <span
                          className={`hidden rounded-full px-2.5 py-0.5 text-xs font-medium sm:inline-block ${accent.pill}`}
                        >
                          {t.level}
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm text-muted">
                          <Clock size={13} className="opacity-70" />
                          {t.minutes} min
                        </span>
                        <ArrowRight
                          size={15}
                          className="text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-fg"
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}