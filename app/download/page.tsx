import type { Metadata } from "next";
import Link from "next/link";
import { DownloadStats } from "@/components/releases/DownloadStats";
import { DownloadGrid } from "@/components/releases/DownloadGrid";
import { Stale, Unavailable } from "@/components/releases/Unavailable";
import { VersionBadge } from "@/components/releases/VersionBadge";
import { site } from "@/config/site";
import { fmtDate, getReleases, latestStable } from "@/lib/releases/github";
import { downloadRelease } from "@/lib/releases/manual";
import { TelegramBanner } from "@/components/TelegramBanner";
import { DownloadMotion } from "@/components/DownloadMotion";

export const revalidate = 300; // keep in sync with config/downloads.ts (Next requires a literal)

export const metadata: Metadata = {
  title: "Download KelzStudio",
  description:
    "Download the latest version of KelzStudio for Windows and macOS.",
  ...(site.url ? { alternates: { canonical: "/download" } } : {}),
  openGraph: {
    title: "Download KelzStudio",
    description:
      "Download the latest version of KelzStudio for Windows and macOS.",
    type: "website",
  },
};

const systemNotes = [
  {
    title: "Windows",
    detail: "64-bit installer.",
    accent: "hover:border-cyan-500/40",
  },
  {
    title: "macOS",
    detail: "Separate builds for Apple Silicon and Intel.",
    accent: "hover:border-fuchsia-500/40",
  },
  {
    title: "Local Storage",
    detail: "Your libraries and files are stored on your computer.",
    accent: "hover:border-amber-500/40",
  },
  {
    title: "Office Files",
    detail:
      "Showing Office files as originals downloads LibreOffice the first time you use it.",
    accent: "hover:border-emerald-500/40",
  },
];

export default async function Download() {
  const d = await getReleases();
  const r = d.ok ? latestStable(d.releases) : undefined;
  const dl = downloadRelease(r);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "KelzStudio",
    applicationCategory: "PresentationApplication",
    operatingSystem: "Windows 64-bit, macOS (Apple Silicon & Intel)",
    ...(dl?.version ? { softwareVersion: dl.version } : {}),
    ...(dl?.publishedAt ? { datePublished: dl.publishedAt } : {}),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    ...(site.url ? { url: `${site.url}/download` } : {}),
  };

  return (
    <main className="relative overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <DownloadMotion />

      {/* Ambient colorful glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/15 via-fuchsia-500/15 to-amber-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-6xl px-5 pb-28 pt-32">
        <header data-dl-reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1 text-xs font-medium text-muted backdrop-blur-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400" />
            Desktop Installers
          </span>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg md:text-5xl">
            Download{" "}
            <span className="bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">
              KelzStudio.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
            Choose your platform and get started with KelzStudio.
          </p>
        </header>

        <div data-dl-reveal className="mt-8 transition-transform duration-300 hover:-translate-y-0.5">
          <TelegramBanner />
        </div>

        <section aria-label="Release downloads" className="mt-10">
          {!dl ? (
            <div data-dl-reveal className="mt-12">
              <Unavailable what="Downloads are" />
            </div>
          ) : (
            <>
              <div
                data-dl-reveal
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-line/80 bg-surface/75 px-5 py-4 backdrop-blur-sm"
              >
                {dl.version && (
                  <VersionBadge version={dl.version} latest={!!r} />
                )}
                {dl.publishedAt && (
                  <span className="text-sm text-muted">
                    Published {fmtDate(dl.publishedAt)}
                  </span>
                )}
                {r && (
                  <Link
                    href={`/releases/${encodeURIComponent(r.tag)}`}
                    className="group ml-auto inline-flex items-center gap-1 text-sm font-medium text-glow hover:underline"
                  >
                    <span>Release notes</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </Link>
                )}
              </div>

              {d.ok && d.stale && (
                <div data-dl-reveal className="mt-6">
                  <Stale at={d.fetchedAt} />
                </div>
              )}

              <div data-dl-reveal className="mt-8">
                {/* <DownloadGrid release={dl} /> */}
              </div>

              {r && d.ok && (
                <div data-dl-reveal className="mt-8">
                  <DownloadStats release={r} all={d.releases} />
                </div>
              )}
            </>
          )}

          {/* System & Storage Notes */}
          <ul
            aria-label="System requirements and storage details"
            className="mt-10 grid gap-4 text-sm text-muted md:grid-cols-2"
          >
            {systemNotes.map((note) => (
              <li
                key={note.title}
                data-dl-reveal
                className={`group rounded-2xl border border-line bg-surface/80 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-surface hover:shadow-md ${note.accent}`}
              >
                <span className="font-semibold text-fg">{note.title}: </span>
                <span>{note.detail}</span>
              </li>
            ))}
          </ul>

          <p
            data-dl-reveal
            className="mt-8 rounded-2xl border border-line/60 bg-surface/50 px-5 py-4 text-sm leading-relaxed text-muted"
          >
            Need an earlier version?{" "}
            <Link
              href="/releases"
              className="font-medium text-glow underline-offset-4 hover:underline"
            >
              View all releases
            </Link>
            . Installer signing and notarization status is not stated here
            until it has been confirmed.
          </p>
        </section>
      </div>
    </main>
  );
}