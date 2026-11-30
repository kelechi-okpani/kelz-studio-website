"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
} from "lucide-react";
import type { LiveThemeAsset } from "@/lib/cloudinary-themes";

type BackgroundTab = "images" | "videos" | "lower-thirds";

interface BackgroundsTabsProps {
  imageBackgrounds: LiveThemeAsset[];
  videoBackgrounds: LiveThemeAsset[];
  lowerThirds: LiveThemeAsset[];
  pageSize?: number;
}

const DEFAULT_PAGE_SIZE = 9;

function BackgroundCard({
  item,
  tab,
}: {
  item: LiveThemeAsset;
  tab: BackgroundTab;
}) {
  const isVideo = item.mediaType === "video";

  return (
    <article
      data-background-card
      data-media-type={item.mediaType}
      data-background-tab={tab}
      className="group overflow-hidden rounded-2xl border border-line bg-surface/85 transition-all duration-300 hover:-translate-y-1 hover:bg-surface hover:shadow-xl"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface2">
        {isVideo ? (
          <video
            src={item.previewUrl}
            poster={item.posterUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={`${item.title} preview`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <img
            src={item.previewUrl}
            alt={`${item.title} preview`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md">
          {tab === "lower-thirds" ? (
            <Layers size={11} />
          ) : isVideo ? (
            <Film size={11} />
          ) : (
            <ImageIcon size={11} />
          )}
          {item.format}
        </span>

        <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/65 px-2 py-0.5 font-mono text-[10px] text-white/90 backdrop-blur-sm">
          {item.resolution}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2.5 px-3.5 py-2.5">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-glow">
            {item.title}
          </h3>
          <p className="truncate text-[10px] text-muted">{item.category}</p>
        </div>

        <a
          href={item.downloadUrl}
          download={item.downloadFileName}
          aria-label={`Download ${item.title}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand px-2.5 py-1.5 text-xs font-semibold text-on-brand transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
        >
          <Download size={12} />
          {item.format}
        </a>
      </div>
    </article>
  );
}

export function BackgroundsTabs({
  imageBackgrounds,
  videoBackgrounds,
  lowerThirds,
  pageSize = DEFAULT_PAGE_SIZE,
}: BackgroundsTabsProps) {
  const [activeTab, setActiveTab] = useState<BackgroundTab>("images");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const tabConfig: Array<{
    key: BackgroundTab;
    label: string;
    count: number;
    icon: typeof ImageIcon;
    items: LiveThemeAsset[];
    emptyFolder: string;
  }> = [
    {
      key: "images",
      label: "Image",
      count: imageBackgrounds.length,
      icon: ImageIcon,
      items: imageBackgrounds,
      emptyFolder: "kelzstudio/themes/images",
    },
    {
      key: "videos",
      label: "Video",
      count: videoBackgrounds.length,
      icon: Film,
      items: videoBackgrounds,
      emptyFolder: "kelzstudio/themes/videos",
    },
    {
      key: "lower-thirds",
      label: "Lower Thirds",
      count: lowerThirds.length,
      icon: Layers,
      items: lowerThirds,
      emptyFolder: "kelzstudio/themes/lower-thirds",
    },
  ];

  const current =
    tabConfig.find((t) => t.key === activeTab) ?? tabConfig[0];

  const visibleItems = current.items.slice(0, visibleCount);
  const hasMore = visibleCount < current.items.length;

  function handleTabChange(nextTab: BackgroundTab) {
    setActiveTab(nextTab);
    setVisibleCount(pageSize);
  }

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [pageSize]);

  useEffect(() => {
    if (!hasMore) return;
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(prev + pageSize, current.items.length)
          );
        }
      },
      { rootMargin: "320px 0px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, pageSize, current.items.length, activeTab]);

  return (
    <div className="mt-6">
      {/* Three Tabs: Image, Video, Lower Thirds */}
      <div
        role="tablist"
        aria-label="Background categories"
        className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-line/80 bg-surface/85 p-1.5 backdrop-blur-md"
      >
        {tabConfig.map((tab) => {
          const Icon = tab.icon;
          const isSelected = tab.key === activeTab;

          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleTabChange(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                isSelected
                  ? "bg-brand text-on-brand shadow-sm"
                  : "text-muted hover:bg-surface2 hover:text-fg"
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                  isSelected
                    ? "bg-black/20 text-on-brand"
                    : "bg-surface2 text-muted"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <section
        role="tabpanel"
        aria-label={`${current.label} backgrounds`}
        className="mt-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold tracking-[.18em] text-glow">
            {current.label.toUpperCase()} ({current.count})
          </h2>

          {current.items.length > 0 && (
            <span className="text-xs text-muted">
              Showing {visibleItems.length} of {current.items.length}
            </span>
          )}
        </div>

        {current.items.length > 0 ? (
          <>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => (
                <BackgroundCard key={item.id} item={item} tab={current.key} />
              ))}
            </div>

            {hasMore && (
              <div
                ref={sentinelRef}
                className="mt-8 flex flex-col items-center justify-center gap-3 py-4"
              >
                <div className="inline-flex items-center gap-2 text-xs text-muted">
                  <Loader2 size={14} className="animate-spin text-brand dark:text-glow" />
                  <span>Scroll for more {current.label.toLowerCase()}…</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      Math.min(prev + pageSize, current.items.length)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-fg transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:bg-surface2 active:scale-[0.98]"
                >
                  <span>
                    Show more ({current.items.length - visibleItems.length} remaining)
                  </span>
                  <ChevronDown size={14} />
                </button>
              </div>
            )}
          </>
        ) : (
          <p className="mt-3 rounded-2xl border border-dashed border-line bg-surface/60 p-5 text-sm text-muted">
            No {current.label.toLowerCase()} assets found in kelzstudio folder{" "}
            <code className="font-mono text-fg">{current.emptyFolder}</code>.
          </p>
        )}
      </section>
    </div>
  );
}