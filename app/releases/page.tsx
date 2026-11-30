import type { Metadata } from "next";
import Link from "next/link";
import { DownloadGrid } from "@/components/releases/DownloadGrid";
import { LatestRelease } from "@/components/releases/LatestRelease";
import { ReleaseListItem } from "@/components/releases/ReleaseListItem";
import { NoStable, Stale, Unavailable } from "@/components/releases/Unavailable";
import { VersionBadge } from "@/components/releases/VersionBadge";
import { ReleasesMotion } from "@/components/ReleasesMotion";
import { site } from "@/config/site";
import { fmtDate, getReleases, latestStable } from "@/lib/releases/github";
import { downloadRelease } from "@/lib/releases/manual";

export const revalidate = 300; // keep in sync with config/downloads.ts (Next requires a literal)

export const metadata: Metadata = {
  title: "KelzStudio Releases",
  description:
    "Explore the latest updates, improvements, and releases of KelzStudio.",
  ...(site.url ? { alternates: { canonical: "/releases" } } : {}),
  openGraph: {
    title: "KelzStudio Releases",
    description:
      "Explore the latest updates, improvements, and releases of KelzStudio.",
    type: "website",
  },
};

type SP = Promise<{ channel?: string; platform?: string; limit?: string }>;
const STEP = 10;

export default async function Releases({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const data = await getReleases();

  // GitHub unavailable (wrong repository, rate limit, network) or no releases published yet:
  // still show the current version and its downloads from the DOWNLOAD_* env settings.
  if (!data.ok || data.releases.length === 0) {
    return <Fallback reason={data.ok ? undefined : data.reason} />;
  }

  const all = data.releases;
  const latest = latestStable(all);
  const hasPre = all.some((r) => r.prerelease);
  const hasWin = all.some((r) => r.assets.some((a) => a.platform === "windows"));
  const hasMac = all.some((r) => r.assets.some((a) => a.platform === "macos"));

  const channel =
    hasPre && (sp.channel === "stable" || sp.channel === "pre")
      ? sp.channel
      : undefined;
  const platform =
    hasWin && hasMac && (sp.platform === "windows" || sp.platform === "macos")
      ? sp.platform
      : undefined;

  const list = all.filter(
    (r) =>
      (!channel || (channel === "pre") === r.prerelease) &&
      (!platform || r.assets.some((a) => a.platform === platform))
  );

  const limit = Math.min(Math.max(parseInt(sp.limit ?? "") || STEP, STEP), 500);
  const href = (o: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const m = { channel, platform, ...o };
    Object.entries(m).forEach(([k, v]) => v && q.set(k, v));
    const s = q.toString();
    return `/releases${s ? `?${s}` : ""}`;
  };

  const chip = (on: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
      on
        ? "border-brand bg-brand text-on-brand shadow-sm"
        : "border-line bg-surface/80 text-fg hover:border-brand/40 hover:bg-surface2"
    }`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "KelzStudio Releases",
    description:
      "Explore the latest updates, improvements, and releases of KelzStudio.",
    ...(site.url ? { url: `${site.url}/releases` } : {}),
    hasPart: all.slice(0, 15).map((r) => ({
      "@type": "SoftwareApplication",
      name: `KelzStudio ${r.version}`,
      softwareVersion: r.version,
      datePublished: r.publishedAt,
      description: r.summary || r.name,
      url: site.url
        ? `${site.url}/releases/${encodeURIComponent(r.tag)}`
        : `/releases/${encodeURIComponent(r.tag)}`,
    })),
  };

  return (
    <Shell jsonLd={jsonLd}>
      {data.stale && (
        <div data-rel-anim className="mb-6">
          <Stale at={data.fetchedAt} />
        </div>
      )}

      <section aria-labelledby="latest-release-heading" data-rel-anim>
        <h2
          id="latest-release-heading"
          className="text-sm font-semibold tracking-[.18em] text-glow"
        >
          LATEST RELEASE
        </h2>
        <div className="mt-4 rounded-3xl border border-line bg-surface/80 p-5 transition-all duration-300 hover:border-cyan-500/40 hover:shadow-lg sm:p-7">
          {latest ? <LatestRelease release={latest} heading={false} /> : <NoStable />}
        </div>
      </section>

      <section aria-labelledby="release-history-heading" className="mt-20">
        <div
          data-rel-anim
          className="flex flex-wrap items-end justify-between gap-4 border-b border-line/70 pb-5"
        >
          <div>
            <h2
              id="release-history-heading"
              className="text-2xl font-semibold tracking-tight text-fg md:text-3xl"
            >
              Release History
            </h2>
            <p className="mt-1 text-sm text-muted">
              Showing {Math.min(limit, list.length)} of {list.length}{" "}
              {list.length === 1 ? "release" : "releases"}
            </p>
          </div>

          {(hasPre || (hasWin && hasMac)) && (
            <nav
              aria-label="Filter releases"
              className="flex flex-wrap gap-2"
            >
              <Link
                href={href({ channel: undefined, platform: undefined })}
                className={chip(!channel && !platform)}
              >
                All
              </Link>
              {hasPre && (
                <>
                  <Link
                    href={href({ channel: "stable" })}
                    className={chip(channel === "stable")}
                  >
                    Stable
                  </Link>
                  <Link
                    href={href({ channel: "pre" })}
                    className={chip(channel === "pre")}
                  >
                    Pre-releases
                  </Link>
                </>
              )}
              {hasWin && hasMac && (
                <>
                  <Link
                    href={href({ platform: "windows" })}
                    className={chip(platform === "windows")}
                  >
                    Windows
                  </Link>
                  <Link
                    href={href({ platform: "macos" })}
                    className={chip(platform === "macos")}
                  >
                    macOS
                  </Link>
                </>
              )}
            </nav>
          )}
        </div>

        {list.length ? (
          <ol className="mt-8 space-y-3">
            {list.slice(0, limit).map((r) => (
              <li
                key={r.tag}
                data-rel-anim
                className="rounded-2xl border border-line/80 bg-surface/70 px-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-surface hover:shadow-sm"
              >
                <ReleaseListItem r={r} />
              </li>
            ))}
          </ol>
        ) : (
          <div
            data-rel-anim
            className="mt-8 rounded-2xl border border-dashed border-line bg-surface/50 p-8 text-center"
          >
            <p className="text-muted">No releases match these filters.</p>
            <Link
              href="/releases"
              className="mt-3 inline-block text-sm font-medium text-glow hover:underline"
            >
              Reset all filters
            </Link>
          </div>
        )}

        {list.length > limit && (
          <div data-rel-anim className="mt-10 text-center">
            <Link
              href={href({ limit: String(limit + STEP) })}
              scroll={false}
              className="btn-ghost inline-flex items-center gap-2 transition-transform duration-200 hover:-translate-y-0.5"
            >
              Load more releases ({list.length - limit} remaining)
            </Link>
          </div>
        )}
      </section>
    </Shell>
  );
}

function Fallback({ reason }: { reason?: string }) {
  const dl = downloadRelease(undefined);
  const hint =
    process.env.NODE_ENV !== "production" && reason ? (
      <p className="mt-6 rounded-xl border border-line bg-surface2 p-4 text-sm text-muted">
        Setup note: Download versions could not be loaded ({reason}). Please
        check your download settings or contact support if the problem
        continues.
      </p>
    ) : null;

  if (!dl) {
    return (
      <Shell>
        <Unavailable />
        {hint}
      </Shell>
    );
  }

  return (
    <Shell>
      <section aria-labelledby="current-release-heading" data-rel-anim>
        <h2
          id="current-release-heading"
          className="text-sm font-semibold tracking-[.18em] text-glow"
        >
          CURRENT RELEASE
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          {dl.version && <VersionBadge version={dl.version} latest />}
          {dl.publishedAt && (
            <span className="text-sm text-muted">
              Published {fmtDate(dl.publishedAt)}
            </span>
          )}
        </div>
        <div className="mt-8">
          {/* <DownloadGrid release={dl} /> */}
        </div>
        <p className="mt-10 max-w-2xl text-muted">
          Detailed release notes and earlier versions will appear here as soon as
          they are published.
        </p>
        {hint}
      </section>
    </Shell>
  );
}

function Shell({
  children,
  jsonLd,
}: {
  children: React.ReactNode;
  jsonLd?: Record<string, unknown>;
}) {
  return (
    <main className="relative overflow-x-clip">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ReleasesMotion />

      {/* Ambient colorful glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/15 via-fuchsia-500/15 to-amber-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-6xl px-5 pb-28 pt-32">
        <header data-rel-anim>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1 text-xs font-medium text-muted backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400" />
            Changelog &amp; Builds
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            KelzStudio{" "}
            <span className="bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">
              Releases
            </span>
          </h1>
          <p className="mb-14 mt-4 max-w-2xl text-base leading-relaxed text-muted">
            Explore the latest updates, improvements, and releases of KelzStudio.
          </p>
        </header>
        {children}
      </div>
    </main>
  );
}