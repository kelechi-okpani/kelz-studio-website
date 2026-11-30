import { Loader2, Sparkles } from "lucide-react";

export default function BackgroundsLoading() {
  return (
    <main className="relative overflow-x-clip">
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

          <div className="mt-4 inline-flex items-center gap-2.5 rounded-2xl border border-line bg-surface/90 px-4 py-3 text-sm text-fg shadow-sm">
            <Loader2 size={16} className="animate-spin text-fuchsia-500" />
            <span>
              Loading image backgrounds, motion video loops, and lower thirds…
            </span>
          </div>
        </header>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-line bg-surface/80 p-4"
            >
              <div className="aspect-video w-full animate-pulse rounded-xl bg-surface2" />
              <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-surface2" />
              <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-surface2" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}