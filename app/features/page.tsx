import type { Metadata } from "next";
import { Shot } from "@/components/Shot";
import {
  documents,
  libraries,
  liveControls,
  outputs,
  platform,
  workflow,
  type Item,
} from "@/content/features";
import { limitations } from "@/content/limits";
import { FeaturesEnhancer } from "@/components/FeaturesEnhancer";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Songs, Scriptures, Media, Presentations, Themes, schedules, three output types, alerts and more in KelzStudio.",
};

const label = "text-sm font-semibold tracking-[.18em] text-glow";

const navSections = [
  { id: "libraries", name: "Libraries" },
  { id: "documents", name: "Documents" },
  { id: "schedule", name: "Schedule" },
  { id: "outputs", name: "Outputs" },
  { id: "controls", name: "Controls" },
  { id: "platform", name: "Platform" },
  { id: "limits", name: "Good to Know" },
];

function Grid({
  items,
  cols = "md:grid-cols-2",
  accent = "from-brand/10 via-transparent to-transparent",
}: {
  items: Item[];
  cols?: string;
  accent?: string;
}) {
  return (
    <div className={`mt-6 grid gap-6 ${cols}`}>
      {items.map((o) => (
        <article
          key={o.title}
          data-feature-card
          className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_24px_48px_-24px_rgb(var(--shadow)/.45)]"
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
          />
          <div className="relative z-10">
            <h3 className="font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-glow">
              {o.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{o.text}</p>
            {o.points && (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-fg/80">
                {o.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Features() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "KelzStudio Features",
    description:
      "Songs, Scriptures, Media, Presentations, Themes, schedules, three output types, alerts and more in KelzStudio.",
  };

  return (
    <main className="relative overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[820px] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-500/15 via-fuchsia-500/15 to-cyan-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-6xl px-5 pb-24 pt-32">
        <header>
          <h1 className="text-3xl font-semibold text-fg md:text-5xl">
            Features
          </h1>
          <p className="mt-4 max-w-2xl text-muted">
            Everything below describes what KelzStudio does today.
          </p>

          {/* Interactive Sticky Section Bar + Live DOM Filter */}
          <FeaturesEnhancer sections={navSections} />
        </header>

        {/* RESOURCE LIBRARIES */}
        <section id="libraries" className="mt-16 scroll-mt-28">
          <h2 className={label}>RESOURCE LIBRARIES</h2>
          <div className="mt-8 space-y-20">
            {libraries.map((f) => (
              <article
                key={f.id}
                id={f.id}
                data-feature-card
                className="group grid scroll-mt-28 items-start gap-8 rounded-3xl border border-line/80 bg-surface/60 p-6 transition-all duration-300 hover:border-amber-500/40 hover:bg-surface lg:grid-cols-2 lg:p-8"
              >
                <div>
                  <h3 className="text-xl font-semibold text-fg transition-colors group-hover:text-amber-500 md:text-2xl">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-muted">{f.summary}</p>
                  <ul className="mt-4 list-disc space-y-1.5 pl-5 text-fg/80">
                    {f.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                {f.shot && (
                  <div className="overflow-hidden rounded-2xl transition-transform duration-500 group-hover:scale-[1.02]">
                    <Shot name={f.shot} />
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* DOCUMENTS AND PRESENTATIONS */}
        <section id="documents" className="mt-24 scroll-mt-28">
          <h2 className={label}>DOCUMENTS AND PRESENTATIONS</h2>
          <Grid
            items={documents}
            cols="md:grid-cols-3"
            accent="from-fuchsia-500/15 via-purple-500/5 to-transparent"
          />
        </section>

        {/* SCHEDULE AND WORKFLOW */}
        <section id="schedule" className="mt-24 scroll-mt-28">
          <h2 className={label}>SCHEDULE AND WORKFLOW</h2>
          <Grid
            items={workflow}
            cols="md:grid-cols-3"
            accent="from-cyan-500/15 via-blue-500/5 to-transparent"
          />
        </section>

        {/* OUTPUT MANAGEMENT */}
        <section id="outputs" className="mt-24 scroll-mt-28">
          <h2 className={label}>OUTPUT MANAGEMENT</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {outputs.map((o) => (
              <article
                key={o.id}
                id={o.id}
                data-feature-card
                className="group relative scroll-mt-28 overflow-hidden rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/50 hover:shadow-[0_24px_48px_-24px_rgb(var(--shadow)/.45)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/15 via-teal-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <div className="relative z-10">
                  <h3 className="font-semibold text-fg transition-colors group-hover:text-emerald-500">
                    {o.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {o.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PRESENTATION CONTROLS */}
        <section id="controls" className="mt-24 scroll-mt-28">
          <h2 className={label}>PRESENTATION CONTROLS</h2>
          <Grid
            items={liveControls}
            cols="md:grid-cols-3"
            accent="from-indigo-500/15 via-violet-500/5 to-transparent"
          />
        </section>

        {/* DATA AND PLATFORM */}
        <section id="platform" className="mt-24 scroll-mt-28">
          <h2 className={label}>DATA AND PLATFORM</h2>
          <Grid
            items={platform}
            cols="md:grid-cols-2"
            accent="from-rose-500/15 via-pink-500/5 to-transparent"
          />
        </section>

        {/* GOOD TO KNOW */}
        <section id="limits" className="mt-24 scroll-mt-28">
          <h2 className={label}>GOOD TO KNOW</h2>
          <p className="mt-3 max-w-2xl text-muted">
            What KelzStudio does not do today, so there are no surprises.
          </p>
          <Grid
            items={limitations}
            cols="md:grid-cols-2"
            accent="from-amber-500/15 via-orange-500/5 to-transparent"
          />
        </section>
      </div>
    </main>
  );
}