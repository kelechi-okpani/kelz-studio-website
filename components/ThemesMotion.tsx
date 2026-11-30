"use client";

import { useEffect, useState } from "react";
import { Film, Image as ImageIcon, LayoutGrid, Search, X } from "lucide-react";

export function ThemesMotion() {
  const [mediaFilter, setMediaFilter] = useState<"all" | "image" | "video">("all");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState<number | null>(null);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-theme-card]"));
    cards.forEach((card, idx) => {
      card.style.opacity = "0";
      card.style.transform = "translateY(16px)";
      card.style.transition =
        "opacity 450ms ease, transform 450ms cubic-bezier(0.22, 1, 0.36, 1)";
      card.style.transitionDelay = `${Math.min((idx % 6) * 60, 300)}ms`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.style.opacity = "1";
            target.style.transform = "translateY(0)";
            observer.unobserve(target);
          }
        }
      },
      { threshold: 0.06 }
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const q = query.trim().toLowerCase();
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-theme-card]"));

    if (mediaFilter === "all" && !q) {
      cards.forEach((card) => {
        card.style.display = "";
      });
      setVisibleCount(null);
      return;
    }

    let count = 0;
    cards.forEach((card) => {
      const cardMedia = card.getAttribute("data-media-type") ?? "";
      const text = card.textContent?.toLowerCase() ?? "";
      const matchesType = mediaFilter === "all" || cardMedia === mediaFilter;
      const matchesText = !q || text.includes(q);
      const show = matchesType && matchesText;

      card.style.display = show ? "" : "none";
      if (show) {
        card.style.opacity = "1";
        card.style.transform = "translateY(0)";
        count += 1;
      }
    });

    setVisibleCount(count);
  }, [mediaFilter, query]);

  const pillClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
      active
        ? "bg-fg text-surface shadow-sm"
        : "text-muted hover:bg-surface2 hover:text-fg"
    }`;

  return (
    <div className="mt-8 rounded-2xl border border-line bg-surface/85 p-3 shadow-sm backdrop-blur-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter themes by media type" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setMediaFilter("all")}
            className={pillClass(mediaFilter === "all")}
          >
            <LayoutGrid size={14} />
            All Themes
          </button>
          <button
            type="button"
            onClick={() => setMediaFilter("image")}
            className={pillClass(mediaFilter === "image")}
          >
            <ImageIcon size={14} />
            Image Themes
          </button>
          <button
            type="button"
            onClick={() => setMediaFilter("video")}
            className={pillClass(mediaFilter === "video")}
          >
            <Film size={14} />
            Video Themes
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search image or video themes..."
            aria-label="Search themes and media"
            className="w-full rounded-xl border border-line bg-surface2/70 py-1.5 pl-9 pr-8 text-sm text-fg placeholder:text-muted focus:border-brand focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear theme search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-fg"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {visibleCount !== null && (
        <div className="mt-2.5 flex items-center justify-between border-t border-line/60 pt-2 text-xs text-muted">
          <span>
            Showing <strong className="text-fg">{visibleCount}</strong>{" "}
            {visibleCount === 1 ? "theme" : "themes"}
          </span>
          <button
            type="button"
            onClick={() => {
              setMediaFilter("all");
              setQuery("");
            }}
            className="font-medium text-brand hover:underline dark:text-glow"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}