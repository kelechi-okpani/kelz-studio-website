import type { Metadata } from "next";
import Link from "next/link";
import { Loader2, RefreshCw, Sparkles } from "lucide-react";
import { getLiveThemeMedia } from "@/lib/cloudinary-themes";
import { BackgroundsTabs } from "@/components/BackgroundsTabs";
import { site } from "@/config/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title:
    "Free Presentation Backgrounds, Worship Videos & Lower Thirds — KelzStudio",
  description:
    "Download free presentation backgrounds, church worship backgrounds, looping video backgrounds, song lyric slides, Bible verse backgrounds, and lower thirds for live streams.",
  keywords: [
    "free presentation backgrounds",
    "presentation backgrounds",
    "church backgrounds",
    "worship backgrounds",
    "free worship backgrounds",
    "video backgrounds",
    "moving backgrounds",
    "looping backgrounds",
    "slide backgrounds",
    "powerpoint backgrounds",
    "bible backgrounds",
    "scripture backgrounds",
    "lyric backgrounds",
    "lower thirds",
    "live stream lower thirds",
    "obs lower thirds",
    "church live stream graphics",
    "event presentation backgrounds",
  ],
  ...(site.url ? { alternates: { canonical: "/media/backgrounds" } } : {}),
  openGraph: {
    title:
      "Free Presentation Backgrounds, Worship Videos & Lower Thirds — KelzStudio",
    description:
      "Download free presentation backgrounds, worship videos, scripture slides, and lower thirds for live streams and events.",
    type: "website",
  },
};

export default async function BackgroundsPage() {
  const { imageThemes, videoThemes, lowerThirdThemes, error } =
    await getLiveThemeMedia();

  if (error) {
    console.error("[backgrounds] theme media fetch failed:", error);
  }

  const allItems = [...imageThemes, ...videoThemes, ...lowerThirdThemes];
  const isStillSyncing = Boolean(error) && allItems.length === 0;

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free Presentation Backgrounds, Worship Videos & Lower Thirds",
    description:
      "Download free presentation backgrounds, church worship backgrounds, looping video backgrounds, song lyric slides, Bible verse backgrounds, and lower thirds for live streams.",
    keywords:
      "free presentation backgrounds, church backgrounds, worship backgrounds, video backgrounds, moving backgrounds, slide backgrounds, bible backgrounds, lyric backgrounds, lower thirds, live stream lower thirds",
    hasPart: allItems.map((item, idx) => ({
      "@type": item.mediaType === "video" ? "VideoObject" : "ImageObject",
      position: idx + 1,
      name: item.title,
      description: item.summary,
      contentUrl: item.previewUrl,
    })),
  };
  return (
    <main className="relative overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[840px] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500/15 via-fuchsia-500/15 to-cyan-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-6xl px-5 pb-24 pt-8 md:pt-12">
        <header>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/85 px-3 py-1 text-xs font-medium text-muted backdrop-blur-sm">
            <Sparkles size={12} className="text-fuchsia-500" />
            Free Slide &amp; Livestream Backgrounds
          </span>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            <span className="bg-gradient-to-r from-amber-500 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent">
              Slide Backgrounds
            </span>{" "}
            &amp; Lower Thirds
          </h1>

          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
            Download image backgrounds, motion video loops, and lower thirds
            for worship songs, scriptures, event slides, and livestreams.
          </p>
        </header>

        {isStillSyncing ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-2xl border border-line bg-surface/90 p-6 shadow-sm transition-all duration-300"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Loader2
                  size={20}
                  className="mt-0.5 shrink-0 animate-spin text-fuchsia-500"
                />
                <div>
                  <p className="text-sm font-semibold text-fg">
                    Still loading backgrounds &amp; motion videos…
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Our media library is taking a moment to respond. Please
                    wait a second or refresh to load your image backgrounds,
                    video loops, and lower thirds.
                  </p>
                </div>
              </div>

              <Link
                href="/media/backgrounds"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface2 px-3.5 py-2 text-xs font-semibold text-fg transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:bg-surface active:scale-[0.98]"
              >
                <RefreshCw size={13} />
                <span>Refresh</span>
              </Link>
            </div>
          </div>
        ) : error ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-center gap-2.5 rounded-2xl border border-line bg-surface/80 px-4 py-3 text-xs text-muted"
          >
            <Loader2 size={14} className="animate-spin text-fuchsia-500" />
            <span>
              Some backgrounds or videos are still finishing loading—showing
              available items now.
            </span>
          </div>
        ) : null}

        <BackgroundsTabs
          imageBackgrounds={imageThemes}
          videoBackgrounds={videoThemes}
          lowerThirds={lowerThirdThemes}
        />

        <div className="mt-12 border-t border-line pt-5 text-sm text-muted">
          <Link
            href="/how-it-works/edit-theme"
            className="text-glow hover:underline"
          >
            How to use backgrounds &amp; lower thirds →
          </Link>
        </div>
      </div>
    </main>
  );
}