import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { getLiveThemeMedia } from "@/lib/cloudinary-themes";
import { BackgroundsTabs } from "@/components/BackgroundsTabs";
import { site } from "@/config/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title:
    "Presentation Backgrounds, Motion Loops & Lower Thirds — KelzStudio",
  description:
    "Download free image backgrounds, motion video loops, and lower thirds for church slides, song lyrics, scriptures, events, and livestreams.",
  keywords: [
    "presentation backgrounds",
    "church slide backgrounds",
    "worship backgrounds",
    "motion loop backgrounds",
    "video backgrounds for slides",
    "lower thirds for livestream",
    "song lyric backgrounds",
    "scripture backgrounds",
    "free presentation backgrounds",
    "KelzStudio backgrounds",
  ],
  ...(site.url ? { alternates: { canonical: "/media/backgrounds" } } : {}),
  openGraph: {
    title:
      "Presentation Backgrounds, Motion Loops & Lower Thirds — KelzStudio",
    description:
      "Free image backgrounds, video motion loops, and lower thirds for church slides, events, and livestreams.",
    type: "website",
  },
};

export default async function BackgroundsPage() {
  const { imageThemes, videoThemes, lowerThirdThemes, error } =
    await getLiveThemeMedia();
  const allItems = [...imageThemes, ...videoThemes, ...lowerThirdThemes];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Presentation Backgrounds, Motion Loops & Lower Thirds",
    description:
      "Download image backgrounds, motion video loops, and lower thirds for slides, church services, events, and livestreams.",
    keywords:
      "presentation backgrounds, church slide backgrounds, worship backgrounds, motion loop backgrounds, lower thirds for livestream",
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

        {error ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-700 dark:text-rose-300"
          >
            <p className="font-semibold">Cloudinary fetch issue</p>
            <p className="mt-1 break-all font-mono">{error}</p>
          </div>
        ) : null}

        <BackgroundsTabs
          imageBackgrounds={imageThemes}
          videoBackgrounds={videoThemes}
          lowerThirds={lowerThirdThemes}
        />

        <div className="mt-12 border-t border-line pt-5 text-sm text-muted">
          <Link href="/how-it-works/edit-theme" className="text-glow hover:underline">
            How to use backgrounds &amp; lower thirds →
          </Link>
        </div>
      </div>
    </main>
  );
}