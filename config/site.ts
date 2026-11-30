export const nav = [
  { label: "Overview", href: "/" },
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Downloads", href: "/download" },
  { label: "Releases", href: "/releases" },
  { label: "Support", href: "/support" },
  { label: "Media", href: "/media" },
];

// Real captures supplied by the developer. Swap files in /public/shots to update everywhere.
export interface ShotInfo {
  src: string;
  w: number;
  h: number;
  alt: string;
  bare?: boolean;
}

export const shots: Record<
  | "hero"
  | "media"
  | "songs"
  | "scriptures"
  | "presentations"
  | "themes"
  | "options"
  | "alternate"
  | "output",
  ShotInfo
> = {
  hero: {
    src: "/shots/hero.png",
    w: 1647,
    h: 1030,
    alt: "KelzStudio with a schedule, Preview and Live panels, and the Media library open",
  },
  media: {
    src: "/shots/media.png",
    w: 1417,
    h: 1027,
    alt: "KelzStudio All Media list showing images and videos with Title, File name and Type",
  },
  songs: {
    src: "/shots/songs.png",
    w: 1532,
    h: 1026,
    alt: "KelzStudio Songs library with a song shown as chorus and verse slides in Preview and Live",
  },
  scriptures: {
    src: "/shots/scriptures.png",
    w: 1533,
    h: 1012,
    alt: "KelzStudio Scriptures library with reference search, results and a book and chapter picker",
  },
  presentations: {
    src: "/shots/presentations.png",
    w: 1521,
    h: 1027,
    alt: "KelzStudio Presentations library with Word and PowerPoint presentations and slide navigation",
  },
  themes: {
    src: "/shots/themes.png",
    w: 1531,
    h: 1027,
    alt: "KelzStudio Theme Editor with slide canvas, toolbar and Inspector",
  },
  options: {
    src: "/shots/options.png",
    w: 1533,
    h: 1032,
    alt: "KelzStudio Options dialog on Main Output, Song settings",
  },
  alternate: {
    src: "/shots/alternate.png",
    w: 1537,
    h: 1032,
    alt: "KelzStudio Options dialog on Alternate Output with monitor, position and margin settings",
  },
  output: {
    src: "/shots/output.png",
    w: 1918,
    h: 1078,
    alt: "A KelzStudio scripture slide as shown on the main output",
    bare: true,
  },
};

export const site = {
  name: "KelzStudio",
  company: "kelechi okpani.",
  tagline: "One Platform. For Every Presentation.",

  description:
    "KelzStudio by kelechi okpani is a free, easy-to-use cross-platform presentation software for Windows and macOS. Built for churches, worship teams, businesses, schools, and live events to project song lyrics, Bible verses, slides, themes, and video backgrounds.",

  keywords: [
    // Brand & Creator
    "KelzStudio",
    "Kelz Studio",
    "Kelz",
    "Studio",
    "KelzNova",
    "kelechi okpani",
    "kelechi",

    // Everyday High-Volume Searches
    "free presentation software",
    "free slideshow maker",
    "free presentation app",
    "free worship software",
    "free church presentation software",
    "free lyric projection software",
    "free Bible projection software",
    "offline presentation software",
    "presentation software download",
    "best free presentation software",
    "easy presentation maker",
    "slide presentation app",
    "projector screen software",
    "dual screen presentation software",
    "second monitor presentation app",

    // General Presentation & Slides
    "present",
    "presentation",
    "presentations",
    "slides",
    "slideshow",
    "slide deck",
    "presentation software",
    "best presentation software",
    "cross platform presentation software",
    "multimedia presentation software",
    "professional presentation software",
    "presentation maker",
    "slideshow software",
    "digital presentation software",
    "presentation management software",
    "presentation tools",
    "PowerPoint alternative",
    "free PowerPoint alternative",

    // Church, Worship & Bible Searches
    "church presentation software",
    "church media software",
    "worship presentation software",
    "church lyrics presentation software",
    "Bible verse presentation software",
    "Bible projection software",
    "song lyrics projection",
    "worship lyrics projector",
    "church screen software",
    "church service presentation",
    "worship lyrics software",
    "church screen presentation",
    "Sunday service presentation software",
    "church announcement software",
    "sermon presentation software",
    "church multimedia software",
    "scripture presentation app",
    "Bible plugins",
    "FreeShow alternative",
    "OpenLP alternative",
    "ProPresenter alternative",
    "EasyWorship alternative",

    // Themes, Images & Video Backgrounds (Everyday Media Searches)
    "presentation themes",
    "slide themes",
    "worship backgrounds",
    "church motion backgrounds",
    "free worship backgrounds",
    "free video backgrounds",
    "looping video backgrounds",
    "background images for slides",
    "HD presentation backgrounds",
    "4K worship backgrounds",
    "stage display software",
    "lower thirds presentation",
    "live alerts display",

    // Events, Conferences & Organizations
    "event presentation software",
    "event media software",
    "live event presentation",
    "conference presentation software",
    "organization presentation software",
    "event slideshow software",
    "live presentation software",
    "live",
    "media",
    "church media",
    "LED wall presentation software",
    "live screen display",

    // Education & Teaching
    "educational presentation software",
    "classroom presentation software",
    "school presentation software",
    "teaching presentation tools",
    "lecture presentation software",

    // Business & Corporate
    "business presentation software",
    "corporate presentation software",
    "business slideshow software",
    "professional slideshow maker",
    "meeting presentation software",

    // Platform & OS Searches
    "desktop presentation app",
    "Windows presentation software",
    "presentation software for Windows",
    "macOS presentation software",
    "presentation software for Mac",
    "cross platform presentation app",
    "presentation software for churches",
    "presentation software for events",
  ],

  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },

  logo: "https://www.kelzstudio.com/logo.png",

  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kelechi-okpani.com",

  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "",

  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(
    /\D/g,
    ""
  ),

  whatsappMessage:
    process.env.NEXT_PUBLIC_WHATSAPP_MESSAGE ??
    "Hello Kelz Studio! I would like to make an enquiry about your presentation software. Please share more information about its features, pricing, and how I can get started.",

  issuesUrl: process.env.NEXT_PUBLIC_ISSUES_URL ?? "",
};