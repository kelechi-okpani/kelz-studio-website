import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlatformDownload } from "@/components/releases/PlatformDownload";
import { ReleaseNotes } from "@/components/releases/ReleaseNotes";
import { Stale, Unavailable } from "@/components/releases/Unavailable";
import { VersionBadge } from "@/components/releases/VersionBadge";
import { ReleasesMotion } from "@/components/ReleasesMotion";
import { site } from "@/config/site";
import { fmtDate, getReleases, latestStable } from "@/lib/releases/github";

export const revalidate = 300; // keep in sync with config/downloads.ts (Next requires a literal)
export const dynamicParams = true;

type P = { params: Promise<{ tag: string }> };

export async function generateStaticParams() {
  const d = await getReleases();
  return d.ok ? d.releases.map((r) => ({ tag: r.tag })) : [];
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const tag = decodeURIComponent((await params).tag);
  const d = await getReleases();
  const r = d.ok ? d.releases.find((x) => x.tag === tag) : undefined;
  if (!r) return { title: "Release" };

  const description =
    r.summary || `KelzStudio ${r.version}, published ${fmtDate(r.publishedAt)}.`;

  return {
    title: `KelzStudio ${r.version}`,
    description,
    openGraph: {
      title: `KelzStudio ${r.version}`,
      description,
      type: "article",
    },
    ...(site.url
      ? { alternates: { canonical: `/releases/${encodeURIComponent(r.tag)}` } }
      : {}),
  };
}

export default async function ReleasePage({ params }: P) {
  const tag = decodeURIComponent((await params).tag);
  const d = await getReleases();

  if (!d.ok) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-28 pt-32">
        <Unavailable what="This release" />
      </div>
    );
  }

  const i = d.releases.findIndex((x) => x.tag === tag);
  if (i < 0) notFound();

  const r = d.releases[i];
  const newer = d.releases[i - 1];
  const older = d.releases[i + 1];
  const isLatest = latestStable(d.releases)?.tag === r.tag;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `KelzStudio ${r.version}`,
    softwareVersion: r.version,
    datePublished: r.publishedAt,
    description:
      r.summary || `KelzStudio ${r.version}, published ${fmtDate(r.publishedAt)}.`,
    applicationCategory: "PresentationApplication",
    releaseNotes: r.url,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <article className="relative mx-auto max-w-5xl overflow-x-clip px-5 pb-28 pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ReleasesMotion />

      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-72 w-[680px] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/15 via-fuchsia-500/15 to-amber-500/15 blur-3xl"
      />

      {d.stale && (
        <div data-rel-anim className="mb-6">
          <Stale at={d.fetchedAt} />
        </div>
      )}

      <nav aria-label="Breadcrumb" data-rel-anim>
        <Link
          href="/releases"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-glow transition hover:underline"
        >
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:-translate-x-1"
          >
            ←
          </span>
          <span>All releases</span>
        </Link>
      </nav>

      <header data-rel-anim className="mt-6">
        <VersionBadge
          version={r.version}
          prerelease={r.prerelease}
          latest={isLatest}
        />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg md:text-4xl">
          {r.name}
        </h1>
        <p className="mt-3 text-sm text-muted sm:text-base">
          Published{" "}
          <time dateTime={r.publishedAt}>{fmtDate(r.publishedAt)}</time> ·{" "}
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-glow hover:underline"
          >
            View on GitHub ↗
          </a>
        </p>
      </header>

      <section aria-labelledby="release-download-heading" data-rel-anim className="mt-14">
        <h2
          id="release-download-heading"
          className="text-sm font-semibold tracking-[.18em] text-glow"
        >
          DOWNLOAD
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface/80 p-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-500/40 hover:shadow-md">
            <PlatformDownload release={r} platform="windows" />
          </div>
          <div className="rounded-2xl border border-line bg-surface/80 p-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-fuchsia-500/40 hover:shadow-md">
            <PlatformDownload release={r} platform="macos" />
          </div>
        </div>
      </section>

      <section aria-labelledby="release-notes-heading" data-rel-anim className="mt-16">
        <h2
          id="release-notes-heading"
          className="text-sm font-semibold tracking-[.18em] text-glow"
        >
          RELEASE NOTES
        </h2>
        <div className="mt-5 max-w-3xl rounded-2xl border border-line/80 bg-surface/70 p-6">
          <ReleaseNotes release={r} />
        </div>
      </section>

      <nav
        aria-label="Release navigation"
        data-rel-anim
        className="mt-20 flex flex-wrap justify-between gap-6 border-t border-line pt-6 text-sm"
      >
        {older ? (
          <Link
            href={`/releases/${encodeURIComponent(older.tag)}`}
            className="group inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/70 px-4 py-2.5 font-medium text-fg transition hover:-translate-x-0.5 hover:border-brand/40 hover:text-glow"
          >
            <span>← Older: {older.version}</span>
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link
            href={`/releases/${encodeURIComponent(newer.tag)}`}
            className="group inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/70 px-4 py-2.5 font-medium text-fg transition hover:translate-x-0.5 hover:border-brand/40 hover:text-glow"
          >
            <span>Newer: {newer.version} →</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}