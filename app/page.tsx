import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, Church, GraduationCap } from "lucide-react";
import { Hero } from "@/components/Hero";
import { Reveal } from "@/components/Reveal";
import { ParallaxShot } from "@/components/ParallaxShot";
import { StickyStory, type Story } from "@/components/StickyStory";
import { DisplayStage } from "@/components/DisplayStage";
import { Orbs } from "@/components/Orbs";
import { getReleases, latestStable } from "@/lib/releases/github";
import { downloadRelease } from "@/lib/releases/manual";
import { libraries } from "@/content/features";
import { site } from "@/config/site";

const h2 = "text-3xl font-semibold tracking-tight text-fg md:text-4xl";

export const metadata: Metadata = {
  title:
    "KelzStudio — Presentation Software for Church Lyrics, Bible Slides & Live Events",
  description:
    "Free and easy presentation software for church song lyrics, Bible verses on screen, PowerPoint & PDF slides, motion backgrounds, and lower thirds with second screen & stage display support.",
  keywords: [
    "presentation software",
    "church presentation software",
    "worship lyrics software",
    "Bible verses on screen",
    "song lyrics projection",
    "church slides app",
    "presentation software like PowerPoint",
    "second monitor presentation software",
    "stage display lyrics",
    "lower thirds for live stream",
    "motion backgrounds for church",
    "free presentation software",
    "KelzStudio",
  ],
  ...(site.url ? { alternates: { canonical: "/" } } : {}),
  openGraph: {
    title:
      "KelzStudio — Presentation Software for Church Lyrics, Bible Slides & Live Events",
    description:
      "Display worship song lyrics, Bible scriptures, slides, backgrounds, and lower thirds across projectors, stage screens, and livestreams.",
    type: "website",
  },
};

const features: Story[] = libraries.map((f) => ({
  id: f.id,
  title: f.title,
  text: f.summary,
  points: f.points,
  shot: f.shot ?? "scriptures",
  href: `/features#${f.id}`,
}));

const workflow: Story[] = [
  {
    id: "w1",
    title: "Keep songs, Bible verses & backgrounds in one place",
    text: "Organize worship song lyrics, Bible scriptures, motion backgrounds, lower thirds, and slide presentations without hunting through folders.",
    shot: "media",
  },
  {
    id: "w2",
    title: "Plan your church service or event order",
    text: "Build your schedule in order with quick notes and a matching background or theme for each song, scripture, or slide.",
    shot: "songs",
  },
  {
    id: "w3",
    title: "Make slides & lower thirds easy to read",
    text: "Adjust font size, text placement, backgrounds, and transitions so lyrics and scriptures stay sharp on big screens and live streams.",
    shot: "themes",
  },
  {
    id: "w4",
    title: "Preview lyrics & slides before going live",
    text: "Check your next song lyrics, Bible verse, or slide in preview first so mistakes never hit the main screen.",
    shot: "scriptures",
  },
  {
    id: "w5",
    title: "Run main screen, stage display & alerts smoothly",
    text: "Switch live slides with logo, black, clear, and alert controls across your projector, second screen, and stage monitor.",
    shot: "output",
  },
];

const audiences = [
  {
    Icon: Church,
    title: "Churches & Worship Teams",
    description:
      "Show worship song lyrics, Bible verses on screen, motion backgrounds, lower thirds, and church announcements in one simple service schedule.",
    cardClass: "md:col-span-2 md:row-span-2",
    featured: true,
  },
  {
    Icon: CalendarDays,
    title: "Events, Conferences & Crusades",
    description:
      "Keep speakers and programs on track with slide preview, smooth transitions, and a dedicated stage display.",
    cardClass: "",
    featured: false,
  },
  {
    Icon: GraduationCap,
    title: "Schools, Classes & Seminars",
    description:
      "Present lesson slides, PDF notes, announcements, and videos cleanly while keeping your computer workspace tidy.",
    cardClass: "",
    featured: false,
  },
  {
    Icon: Building2,
    title: "Offices, Meetings & Organizations",
    description:
      "Present PowerPoint, PDF, and spreadsheet slides plus video clips for team meetings, training sessions, and live broadcasts.",
    cardClass: "md:col-span-2",
    featured: false,
  },
] as const;

export default async function Home() {
  const releaseResult = await getReleases();
  const latest = releaseResult.ok ? latestStable(releaseResult.releases) : undefined;
  const latestDownload = downloadRelease(latest);

  const releaseLabel =
  (latest as { version?: string; tag?: string; name?: string } | undefined)
    ?.version ??
  (latest as { tag?: string; name?: string } | undefined)?.tag ??
  (latest as { name?: string } | undefined)?.name ??
  "latest";
  
  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name || "KelzStudio",
    applicationCategory: "PresentationApplication",
    operatingSystem: "Windows, macOS",
    description:
      "Presentation software for church song lyrics, Bible verses on screen, PowerPoint and PDF slides, backgrounds, lower thirds, and multi-screen live display.",
    keywords:
      "presentation software, church presentation software, worship lyrics software, Bible verses on screen, second monitor presentation software, stage display lyrics, lower thirds for live stream",
    ...(site.url ? { url: site.url } : {}),
    ...(latest?.tag_name ? { softwareVersion: latest.tag_name } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />

      <Hero />

      {/* Everyday Search Overview */}
      <section id="overview" className="scroll-mt-20 py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-glow">
                  Church Slides, Lyrics &amp; Live Display Software
                </p>
                <h2 className={`${h2} mt-2`}>
                  Simple Presentation Software for Song Lyrics, Bible Verses &amp; Live Slides.
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-base leading-relaxed text-muted md:text-lg">
                  Display worship lyrics, Bible scriptures, PowerPoint or PDF
                  slides, motion backgrounds, and lower thirds from one easy
                  desktop app.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/media/backgrounds"
                    className="group inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-on-brand transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
                  >
                    <span>Browse backgrounds &amp; lower thirds</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </Link>

                  <Link
                    href="/releases"
                    className="group inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium text-fg transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:bg-surface2 active:scale-[0.98]"
                  >
                    <span>
                      {latestDownload
                        ? `Download ${latest?.tag_name ?? "latest"}`
                        : "Download app"}
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <ParallaxShot
          name="media"
          className="mx-auto mt-14 max-w-[78rem] px-5 md:mt-16 md:px-10"
        />
      </section>

      {/* Libraries & Core Capabilities */}
      <section id="features" className="scroll-mt-20 bg-surface2 py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal>
            <h2 className={`${h2} max-w-4xl`}>
              Built for Worship Songs, Bible Scriptures, Slides &amp; Video Loops.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-muted">
              Move smoothly between song lyrics, Bible verses, presentations, and
              backgrounds during church services, events, or live streams.
            </p>
          </Reveal>

          <div className="mt-12">
            <StickyStory items={features} />
          </div>
        </div>
      </section>

      {/* Unified Workspace Showcase */}
      <section className="force-dark relative overflow-hidden bg-bg bg-[radial-gradient(70rem_30rem_at_50%_0%,rgb(var(--brand)/.35),transparent_70%)] py-28 text-fg md:py-32">
        <Orbs />
        <div className="relative mx-auto max-w-[88rem] px-5 text-center md:px-10">
          <Reveal>
            <h2 className={`${h2} mx-auto max-w-3xl`}>
              Schedule, Slide Preview &amp; Live Screen in One View.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base text-muted">
              Line up your service or event, preview lyrics and scriptures
              ahead of time, and send slides live from one screen.
            </p>
          </Reveal>

          <ParallaxShot name="songs" className="mx-auto mt-14 max-w-6xl" />
        </div>
      </section>

      {/* Multi-Display & Stage Control */}
      <section className="py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal>
            <h2 className={h2}>
              Second Screen, Stage Display &amp; Live Stream Output Made Easy.
            </h2>
            <p className="mt-5 max-w-2xl text-base text-muted">
              Show clean slides on the main screen, cues on a stage display, and
              overlays for your live stream without extra complexity.
            </p>
          </Reveal>

          <div className="mt-14">
            <DisplayStage />
          </div>
        </div>
      </section>

      {/* Step-by-Step Workflow */}
      <section className="bg-surface2 py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal>
            <h2 className={h2}>How to Go From Prep to Live Slides in 5 Steps.</h2>
            <p className="mt-4 max-w-2xl text-base text-muted">
              Easy enough for new volunteers and media operators to follow on
              any service or event day.
            </p>
          </Reveal>

          <div className="mt-10">
            <StickyStory items={workflow} numbered />
          </div>
        </div>
      </section>

      {/* Audience Use Cases */}
      <section className="py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal>
            <h2 className={h2}>Made for Churches, Events, Schools &amp; Teams.</h2>
            <p className="mt-4 max-w-2xl text-base text-muted">
              Use one tool for Sunday worship lyrics and Bible slides, event
              schedules, school lessons, or office presentations.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-4 md:grid-cols-4 md:grid-rows-2">
            {audiences.map(
              ({ Icon, title, description, cardClass, featured }, idx) => (
                <Reveal key={title} delay={idx * 0.07} className={cardClass}>
                  <div className="group flex h-full min-h-[11rem] flex-col justify-between rounded-2xl border border-line bg-surface p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/50 hover:shadow-xl">
                    <Icon
                      className="text-brand transition-transform duration-300 group-hover:scale-110 dark:text-glow"
                      size={featured ? 40 : 28}
                    />
                    <div>
                      <h3
                        className={`font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-glow ${
                          featured ? "text-2xl" : "text-lg"
                        }`}
                      >
                        {title}
                      </h3>
                      <p className="mt-2 leading-relaxed text-muted">
                        {description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              )
            )}
          </div>
        </div>
      </section>
    </>
  );
}