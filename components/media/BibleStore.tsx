"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Loader2,
  Search,
  ShoppingCart,
  Sparkles,
  X,
} from "lucide-react";

export interface StoreBible {
  code: string;
  slug: string;
  name: string;
  language: string;
  priceUsd: number;
  copyright: string;
}

type AccessFilter = "all" | "free" | "paid";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getUsdAmount(bible: StoreBible): number {
  return typeof bible.priceUsd === "number" && Number.isFinite(bible.priceUsd)
    ? Math.max(0, bible.priceUsd)
    : 0;
}

function formatUsd(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

export function BibleStore({ bibles }: { bibles: StoreBible[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<AccessFilter>("all");
  const [buying, setBuying] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const counts = useMemo(() => {
    let freeCount = 0;
    let paidCount = 0;
    for (const b of bibles) {
      if (getUsdAmount(b) === 0) freeCount += 1;
      else paidCount += 1;
    }
    return { all: bibles.length, free: freeCount, paid: paidCount };
  }, [bibles]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return bibles.filter((b) => {
      const price = getUsdAmount(b);
      if (filter === "free" && price > 0) return false;
      if (filter === "paid" && price === 0) return false;
      if (!s) return true;
      return `${b.code} ${b.name} ${b.language} ${b.copyright}`
        .toLowerCase()
        .includes(s);
    });
  }, [q, filter, bibles]);

  async function pay(bible: StoreBible) {
    setError("");
    const cleanEmail = email.trim();
    if (!EMAIL.test(cleanEmail)) {
      setError("Please enter a valid email address for your receipt.");
      return;
    }

    const amountUsd = getUsdAmount(bible);
    setBusy(true);
    try {
      const res = await fetch("/api/media/bible/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: bible.code,
          email: cleanEmail,
          currency: "USD",
          amountUsd,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Payment could not start.");
      }
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Search + Quick Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted transition-colors"
            size={18}
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, code, language, or edition…"
            aria-label="Search Bible plugins"
            className="w-full rounded-2xl border border-line bg-surface py-3 pl-10 pr-10 text-sm text-fg outline-none transition-all duration-200 focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted transition-colors hover:bg-surface2 hover:text-fg"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter Bible plugins"
          className="inline-flex shrink-0 items-center gap-1 rounded-2xl border border-line bg-surface/90 p-1"
        >
          {(
            [
              { key: "all", label: "All", count: counts.all },
              { key: "free", label: "Free", count: counts.free },
              { key: "paid", label: "Standard", count: counts.paid },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(tab.key);
                  setError("");
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-[0.98] ${
                  active
                    ? "bg-brand text-on-brand shadow-sm"
                    : "text-muted hover:bg-surface2 hover:text-fg"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    active ? "bg-black/20 text-on-brand" : "bg-surface2 text-muted"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results List */}
      <ul className="space-y-3">
        {list.map((b) => {
          const priceUsd = getUsdAmount(b);
          const free = priceUsd === 0;
          const open = !free && buying === b.code;

          return (
            <li
              key={b.code}
              className={`rounded-2xl border bg-surface/90 p-5 transition-all duration-300 ${
                open
                  ? "border-brand/60 bg-surface shadow-lg"
                  : "border-line hover:-translate-y-0.5 hover:border-brand/40 hover:bg-surface hover:shadow-md"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-line bg-surface2 px-2 py-0.5 font-mono text-xs font-semibold text-fg">
                      {b.code}
                    </span>
                    <h3 className="text-base font-semibold text-fg">{b.name}</h3>
                    <span className="rounded-full bg-surface2 px-2.5 py-0.5 text-xs text-muted">
                      {b.language}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {b.copyright}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-sm font-semibold ${
                      free
                        ? "text-sky-600 dark:text-sky-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {free ? "Free" : "Standard"}
                  </span>

                  {free ? (
                    <a
                      href={`/api/media/bible/free?slug=${encodeURIComponent(b.slug)}`}
                      className="btn-primary rounded-xl px-4 py-2.5 text-sm group inline-flex items-center gap-1 transition-all  duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                    >
                      <Download
                        size={16}
                        className="transition-transform duration-200 group-hover:translate-y-0.5"
                      />
                      <span className="text-sm">Download</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      aria-expanded={open}
                      onClick={() => {
                        setBuying(open ? null : b.code);
                        setError("");
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 ${
                        open
                          ? "border border-line bg-surface2 text-fg"
                          : "btn-primary"
                      }`}
                    >
                      {open ? (
                        <>
                          <X size={16} />
                          <span>Close</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={16} />
                          <span>Buy · {formatUsd(priceUsd)}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Animated Expandable Paystack Checkout Drawer */}
              <div
                className={`grid transition-all duration-300 ease-out ${
                  open
                    ? "mt-4 grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-line pt-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles size={13} className="text-brand dark:text-glow" />
                        Instant plugin access sent after Paystack confirmation
                      </span>
                      <span className="font-medium text-fg">
                        Total: {formatUsd(priceUsd)}
                      </span>
                    </div>

                    <fieldset disabled={busy} className="m-0 border-0 p-0">
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter email for receipt & download link"
                          autoComplete="email"
                          readOnly={busy}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && email.trim() && !busy) {
                              e.preventDefault();
                              void pay(b);
                            }
                          }}
                          className="flex-1 rounded-xl border border-line bg-bg px-4 py-2.5 text-sm text-fg outline-none transition-all duration-200 focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-60"
                        />
                        <button
                          type="button"
                          disabled={busy || !email.trim()}
                          onClick={() => void pay(b)}
                          className="btn-primary inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {busy ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />
                              <span className="text-sm">Redirecting to Paystack…</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={16} />
                              <span>Pay {formatUsd(priceUsd)} with Paystack</span>
                            </>
                          )}
                        </button>
                      </div>
                    </fieldset>

                    {error && (
                      <p
                        role="alert"
                        className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-500"
                      >
                        {error}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}

        {list.length === 0 && (
          <li className="rounded-2xl border border-dashed border-line bg-surface/60 p-8 text-center">
            <p className="text-sm font-medium text-fg">
              No Bible plugins match your search
            </p>
            <p className="mt-1 text-xs text-muted">
              Try another language, code, or switch filter tabs.
            </p>
            {(q || filter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setFilter("all");
                }}
                className="mt-4 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-fg transition hover:bg-surface2"
              >
                Reset filters
              </button>
            )}
          </li>
        )}
      </ul>
    </div>
  );
}