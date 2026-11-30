import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, Clock, Layers } from "lucide-react";
import { tutorials } from "@/content/tutorials";
import { StepCheckButton, TutorialReadingBar } from "@/components/TutorialProgress";

type P = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return tutorials.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const t = tutorials.find((x) => x.slug === slug);
  if (!t) return {};

  return {
    title: t.title,
    description: t.intro,
    openGraph: {
      title: `${t.title} — KelzStudio`,
      description: t.intro,
      type: "article",
    },
  };
}

export default async function Tutorial({ params }: P) {
  const { slug } = await params;
  const i = tutorials.findIndex((t) => t.slug === slug);
  if (i < 0) notFound();

  const t = tutorials[i];
  const prev = tutorials[i - 1];
  const next = tutorials[i + 1];
  const related = tutorials.filter(
    (x) => x.category === t.category && x.slug !== slug
  );

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: t.title,
    description: t.intro,
    totalTime: `PT${t.minutes}M`,
    step: t.steps.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      text: s.text,
      ...(s.shot ? { image: s.shot } : {}),
    })),
  };

  return (
    <>
      <TutorialReadingBar />

      <article className="relative mx-auto max-w-3xl px-5 pb-24 pt-32">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
        />

        {/* Ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-72 w-[640px] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500/15 via-fuchsia-500/15 to-cyan-500/15 blur-3xl"
        />

        {/* Breadcrumb & Back Link */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted"
        >
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-1 text-glow transition hover:underline"
          >
            <ArrowLeft size={13} />
            All guides
          </Link>
          <ChevronRight size={13} className="opacity-50" />
          <span className="capitalize">{t.category}</span>
          <ChevronRight size={13} className="opacity-50" />
          <span className="truncate text-fg">{t.title}</span>
        </nav>

        {/* Header */}
        <header className="mt-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-3 py-1 text-fg">
              <Layers size={12} className="text-glow" />
              {t.level}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-3 py-1 text-muted">
              <Clock size={12} />
              {t.minutes} min read
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            {t.title}
          </h1>

          <p className="mt-5 rounded-2xl border border-line bg-surface/70 p-5 text-base leading-relaxed text-fg/85">
            {t.intro}
          </p>
        </header>

        {/* Steps */}
        <ol className="mt-10 space-y-6">
          {t.steps.map((s, n) => (
            <li
              key={n}
              className="group flex gap-4 rounded-2xl border border-line/80 bg-surface/60 p-5 transition-all duration-300 hover:border-brand/40 hover:bg-surface hover:shadow-sm"
            >
              <StepCheckButton stepNumber={n + 1} slug={t.slug} />

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Step {n + 1}
                </p>
                <p className="mt-1 leading-relaxed text-fg/85">{s.text}</p>
                {s.shot && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface2/50">
                    <Image
                      src={s.shot}
                      alt={`${t.title} — step ${n + 1} screenshot`}
                      width={1500}
                      height={800}
                      className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.015]"
                    />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>

        {/* Shortcuts / Reference Table */}
        {t.table && (
          <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface2 text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Shortcut</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {t.table.map(([k, v]) => (
                    <tr
                      key={k}
                      className="transition-colors hover:bg-surface2/40"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-medium text-fg">
                        <kbd className="rounded-md border border-line bg-surface2 px-2 py-1">
                          {k}
                        </kbd>
                      </td>
                      <td className="px-4 py-3 text-fg/85">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Notes */}
        {t.notes?.map((n) => (
          <aside
            key={n}
            aria-label="Note"
            className="mt-8 rounded-2xl border border-glow/30 bg-surface2/80 p-4 text-sm leading-relaxed text-fg/85"
          >
            <strong className="font-semibold text-fg">Note: </strong>
            {n}
          </aside>
        ))}

        {/* Related Guides */}
        {!!related.length && (
          <section
            aria-labelledby="related-heading"
            className="mt-12 rounded-2xl border border-line bg-surface/60 p-6"
          >
            <h2 id="related-heading" className="font-semibold text-fg">
              Related in {t.category}
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/how-it-works/${r.slug}`}
                    className="group flex items-center justify-between rounded-xl border border-line/70 bg-surface px-4 py-2.5 text-sm text-glow transition-all hover:-translate-y-0.5 hover:border-brand/40"
                  >
                    <span className="truncate font-medium">{r.title}</span>
                    <ArrowRight
                      size={14}
                      className="shrink-0 transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Prev / Next Guide Footer */}
        <nav
          className="mt-14 flex items-center justify-between gap-4 border-t border-line pt-6 text-sm"
          aria-label="Guide navigation"
        >
          {prev ? (
            <Link
              href={`/how-it-works/${prev.slug}`}
              className="group inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 font-medium text-fg transition hover:-translate-x-0.5 hover:border-brand/40"
            >
              <ArrowLeft size={15} className="text-glow" />
              <span className="line-clamp-1">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}

          {next ? (
            <Link
              href={`/how-it-works/${next.slug}`}
              className="group inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 font-medium text-fg transition hover:translate-x-0.5 hover:border-brand/40"
            >
              <span className="line-clamp-1">{next.title}</span>
              <ArrowRight size={15} className="text-glow" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </>
  );
}