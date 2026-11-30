"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

export function HowItWorksFilter({ categories }: { categories: string[] }) {
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState<number | null>(null);

  // Subtle card entrance animation on mount
  useEffect(() => {
    const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-guide-item]"));
    rows.forEach((row, idx) => {
      row.style.opacity = "0";
      row.style.transform = "translateY(10px)";
      row.style.transitionDelay = `${Math.min(idx * 35, 280)}ms`;
    });

    requestAnimationFrame(() => {
      rows.forEach((row) => {
        row.style.opacity = "1";
        row.style.transform = "translateY(0)";
      });
    });
  }, []);

  // Live filter across rendered guide items & sections
  useEffect(() => {
    const q = query.trim().toLowerCase();
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-guide-category]"));
    const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-guide-item]"));

    if (!q && activeCat === "all") {
      sections.forEach((sec) => {
        sec.style.display = "";
      });
      rows.forEach((row) => {
        row.style.display = "";
      });
      setVisibleCount(null);
      return;
    }

    let matched = 0;
    sections.forEach((sec) => {
      const cat = sec.getAttribute("data-guide-category") ?? "";
      const catMatches = activeCat === "all" || cat === activeCat;
      const sectionRows = Array.from(sec.querySelectorAll<HTMLElement>("[data-guide-item]"));
      let sectionHasMatch = false;

      sectionRows.forEach((row) => {
        const text = row.textContent?.toLowerCase() ?? "";
        const textMatches = !q || text.includes(q);
        const show = catMatches && textMatches;
        row.style.display = show ? "" : "none";
        if (show) {
          matched += 1;
          sectionHasMatch = true;
        }
      });

      sec.style.display = sectionHasMatch ? "" : "none";
    });

    setVisibleCount(matched);
  }, [query, activeCat]);

  return (
    <div className="mt-8 rounded-2xl border border-line bg-surface/85 p-3 shadow-sm backdrop-blur-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter guides by category">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
              activeCat === "all"
                ? "bg-fg text-surface shadow-sm"
                : "text-muted hover:bg-surface2 hover:text-fg"
            }`}
          >
            All
          </button>
          {categories.map((cat) => {
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-all duration-200 ${
                  active
                    ? "bg-fg text-surface shadow-sm"
                    : "text-muted hover:bg-surface2 hover:text-fg"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides..."
            aria-label="Search guides"
            className="w-full rounded-xl border border-line bg-surface2/70 py-1.5 pl-9 pr-8 text-sm text-fg placeholder:text-muted focus:border-brand focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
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
            {visibleCount === 1 ? "guide" : "guides"}
          </span>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCat("all");
            }}
            className="font-medium text-brand hover:underline dark:text-glow"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );
}