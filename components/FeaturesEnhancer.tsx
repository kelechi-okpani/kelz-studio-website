"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

export function FeaturesEnhancer({
  sections,
}: {
  sections: { id: string; name: string }[];
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [matchCount, setMatchCount] = useState<number | null>(null);

  // 1. Scroll-reveal animation + active section spy
  useEffect(() => {
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-feature-card]")
    );

    cards.forEach((card, i) => {
      card.style.opacity = "0";
      card.style.transform = "translateY(18px)";
      card.style.transitionDelay = `${(i % 4) * 60}ms`;
    });

    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.style.opacity = "1";
            el.style.transform = "translateY(0)";
            cardObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.08 }
    );

    cards.forEach((card) => cardObserver.observe(card));

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );

    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) sectionObserver.observe(el);
    });

    return () => {
      cardObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, [sections]);

  // 2. Real-time interactive filtering of feature cards on the page
  useEffect(() => {
    const q = query.trim().toLowerCase();
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-feature-card]")
    );

    if (!q) {
      cards.forEach((card) => {
        card.style.display = "";
      });
      setMatchCount(null);
      return;
    }

    let count = 0;
    cards.forEach((card) => {
      const text = card.textContent?.toLowerCase() ?? "";
      const isMatch = text.includes(q);
      card.style.display = isMatch ? "" : "none";
      if (isMatch) {
        card.style.opacity = "1";
        card.style.transform = "translateY(0)";
        count++;
      }
    });
    setMatchCount(count);
  }, [query]);

  return (
    <div className="sticky top-20 z-30 mt-8 rounded-2xl border border-line bg-surface/90 p-3 shadow-lg backdrop-blur-md">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Section Jump Buttons */}
        <nav
          aria-label="Feature sections"
          className="flex flex-wrap items-center gap-1.5"
        >
          {sections.map((s) => {
            const active = activeId === s.id;
            return (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={() => {
                  setQuery("");
                  setActiveId(s.id);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? "bg-fg text-surface shadow-sm"
                    : "text-muted hover:bg-surface2 hover:text-fg"
                }`}
              >
                {s.name}
              </a>
            );
          })}
        </nav>

        {/* Live Search Filter */}
        <div className="relative w-full md:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter features..."
            aria-label="Filter features"
            className="w-full rounded-xl border border-line bg-surface2/70 py-1.5 pl-9 pr-8 text-sm text-fg placeholder:text-muted focus:border-brand focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-fg"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {matchCount !== null && (
        <div className="mt-2.5 flex items-center justify-between border-t border-line/60 pt-2 text-xs text-muted">
          <span>
            Showing <strong className="text-fg">{matchCount}</strong> matching{" "}
            {matchCount === 1 ? "feature" : "features"}
          </span>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="font-medium text-brand hover:underline dark:text-glow"
          >
            Show all
          </button>
        </div>
      )}
    </div>
  );
}