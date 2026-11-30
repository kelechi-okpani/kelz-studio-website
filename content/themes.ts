export type ThemeCategory =
  | "Worship & Songs"
  | "Scriptures"
  | "Presentations & Events";

export interface ThemeAccent {
  badge: string;
  borderHover: string;
  glow: string;
  button: string;
}

export interface BaseThemeItem {
  id: string;
  slug: string;
  title: string;
  category: ThemeCategory;
  formatLabel: string;
  resolution: string;
  themeFile: string;
  /** Exact Cloudinary Public ID (e.g. "kelzstudio/themes/images/golden-dawn-sanctuary") */
  publicId: string;
  downloadFileName: string;
  summary: string;
  tags: string[];
  accent: ThemeAccent;
}

export interface ImageThemeItem extends BaseThemeItem {
  mediaType: "image";
  extension?: "jpg" | "avif" | "png" | "webp";
}

export interface VideoThemeItem extends BaseThemeItem {
  mediaType: "video";
  extension?: "mp4" | "webm";
  durationSec?: number;
}

export type ThemeItem = ImageThemeItem | VideoThemeItem;

function getCloudName(): string {
  const envCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  if (envCloud && envCloud !== "fggrtgerr" && envCloud !== "qfozcwxa") {
    return envCloud;
  }
  return envCloud || "fggrtgerr";
}

function cleanPublicId(publicId: string): string {
  return publicId
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.(jpg|jpeg|png|webp|avif|mp4|webm)$/i, "");
}

function cleanAttachmentName(fileName: string): string {
  const base = fileName
    .trim()
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_");
  return base || "download";
}

/**
 * Generates a direct Cloudinary delivery or attachment download URL.
 * - For browser previews (`download: false`), uses `f_auto` / `q_auto` so Cloudinary
 *   delivers compatible formats without extension mismatches.
 * - For downloads (`download: true`), attaches `fl_attachment:<name>` and uses the
 *   configured extension when provided.
 */
export function getCloudinaryUrl(
  item: ThemeItem,
  options?: { download?: boolean; transform?: string }
): string {
  const cloudName = getCloudName();
  const resourceType = item.mediaType === "video" ? "video" : "image";
  const id = cleanPublicId(item.publicId);
  const transforms: string[] = [];

  if (options?.transform?.trim()) {
    transforms.push(options.transform.trim());
  }

  if (options?.download) {
    const attachmentName = cleanAttachmentName(item.downloadFileName);
    transforms.push(`fl_attachment:${attachmentName}`);
  } else if (item.mediaType === "image" && !transforms.some((t) => t.includes("f_"))) {
    transforms.push("f_auto");
  }

  const transformSegment =
    transforms.length > 0 ? `${transforms.join(",")}/` : "";

  // When `f_auto` is used for image previews without a forced extension, omitting `.ext`
  // lets Cloudinary pick the best format supported by the browser.
  const hasAutoFormat =
    !options?.download &&
    item.mediaType === "image" &&
    transformSegment.includes("f_auto");

  const extSuffix =
    !hasAutoFormat && item.extension ? `.${item.extension}` : "";

  return `https://res.cloudinary.com/${cloudName}/${resourceType}/upload/${transformSegment}${id}${extSuffix}`;
}

/**
 * Generates a Cloudinary JPEG frame URL from a video asset for `<video poster={...}>`.
 */
export function getCloudinaryVideoPosterUrl(item: VideoThemeItem): string {
  const cloudName = getCloudName();
  const id = cleanPublicId(item.publicId);
  return `https://res.cloudinary.com/${cloudName}/video/upload/so_0,f_jpg,q_auto,w_960/${id}.jpg`;
}

export const imageThemes: ImageThemeItem[] = [
  {
    id: "golden-dawn-sanctuary",
    slug: "golden-dawn-sanctuary",
    title: "Golden Dawn Sanctuary",
    category: "Worship & Songs",
    mediaType: "image",
    extension: "jpg",
    formatLabel: "Free JPG Image",
    resolution: "3840×2160 (4K)",
    themeFile: "golden-dawn-sanctuary.kelz-theme.json",
    publicId: "kelzstudio/themes/images/golden-dawn-sanctuary",
    downloadFileName: "golden-dawn-sanctuary.jpg",
    summary:
      "Warm amber light rays and soft depth blur designed for lyrics, centered typography, and calm song transitions.",
    tags: ["theme", "image", "worship", "song lyrics", "4k background"],
    accent: {
      badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
      borderHover: "hover:border-amber-500/50",
      glow: "group-hover:shadow-amber-500/15",
      button: "bg-amber-500 text-slate-950 hover:bg-amber-400",
    },
  },
  {
    id: "blue-abstract-background",
    slug: "blue-abstract-background",
    title: "Blue Abstract Background",
    category: "Scriptures",
    mediaType: "image",
    extension: "avif",
    formatLabel: "Free AVIF Image",
    resolution: "3840×2160 (4K)",
    themeFile: "serene-horizon-scripture.kelz-theme.json",
    publicId: "kelzstudio/themes/images/blue-abstract-background",
    downloadFileName: "blue-abstract-background.avif",
    summary:
      "Clean ocean-blue visual backdrop with balanced verse spacing and clear scripture reference styling.",
    tags: ["theme", "image", "scripture", "bible verses", "clean layout"],
    accent: {
      badge: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
      borderHover: "hover:border-cyan-500/50",
      glow: "group-hover:shadow-cyan-500/15",
      button: "bg-cyan-500 text-slate-950 hover:bg-cyan-400",
    },
  },
  {
    id: "studio-prism-stage",
    slug: "studio-prism-stage",
    title: "Studio Prism Stage",
    category: "Presentations & Events",
    mediaType: "image",
    extension: "jpg",
    formatLabel: "Free JPG Image",
    resolution: "3840×2160 (4K)",
    themeFile: "studio-prism-stage.kelz-theme.json",
    publicId: "kelzstudio/themes/images/studio-prism-stage",
    downloadFileName: "studio-prism-stage.jpg",
    summary:
      "Sharp geometric light image tailored for conferences, keynote slides, announcements, and event schedules.",
    tags: ["theme", "image", "presentation", "event slides", "modern"],
    accent: {
      badge: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
      borderHover: "hover:border-indigo-500/50",
      glow: "group-hover:shadow-indigo-500/15",
      button: "bg-indigo-500 text-white hover:bg-indigo-400",
    },
  },
];

export const videoThemes: VideoThemeItem[] = [
  {
    id: "velvet-nebula-motion",
    slug: "velvet-nebula-motion",
    title: "Velvet Nebula Motion",
    category: "Worship & Songs",
    mediaType: "video",
    extension: "mp4",
    durationSec: 15,
    formatLabel: "Free MP4 Video",
    resolution: "1920×1080 (60fps Loop)",
    themeFile: "velvet-nebula-motion.kelz-theme.json",
    publicId: "kelzstudio/themes/videos/velvet-nebula-motion",
    downloadFileName: "velvet-nebula-motion.mp4",
    summary:
      "Slow-drifting violet and deep indigo motion background paired with high-contrast white lyric layout.",
    tags: ["theme", "video", "motion loop", "worship", "dark theme"],
    accent: {
      badge: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300",
      borderHover: "hover:border-fuchsia-500/50",
      glow: "group-hover:shadow-fuchsia-500/15",
      button: "bg-fuchsia-500 text-white hover:bg-fuchsia-400",
    },
  },
  {
    id: "emerald-mist-flow",
    slug: "emerald-mist-flow",
    title: "Emerald Mist Flow",
    category: "Scriptures",
    mediaType: "video",
    extension: "mp4",
    durationSec: 20,
    formatLabel: "Free MP4 Video",
    resolution: "1920×1080 (Seamless Loop)",
    themeFile: "emerald-mist-flow.kelz-theme.json",
    publicId: "kelzstudio/themes/videos/emerald-mist-flow",
    downloadFileName: "emerald-mist-flow.mp4",
    summary:
      "Gentle forest-mist motion backdrop crafted to keep long scripture passages readable on projection screens.",
    tags: ["theme", "video", "scripture", "forest", "calm motion"],
    accent: {
      badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      borderHover: "hover:border-emerald-500/50",
      glow: "group-hover:shadow-emerald-500/15",
      button: "bg-emerald-500 text-slate-950 hover:bg-emerald-400",
    },
  },
  {
    id: "aurora-waves-keynote",
    slug: "aurora-waves-keynote",
    title: "Aurora Waves Keynote",
    category: "Presentations & Events",
    mediaType: "video",
    extension: "mp4",
    durationSec: 15,
    formatLabel: "Free MP4 Video",
    resolution: "1920×1080 (60fps Loop)",
    themeFile: "aurora-waves-keynote.kelz-theme.json",
    publicId: "kelzstudio/themes/videos/aurora-waves-keynote",
    downloadFileName: "aurora-waves-keynote.mp4",
    summary:
      "Dynamic ribbon waves video background with structured title and bullet alignment for live sessions.",
    tags: ["theme", "video", "presentation", "aurora", "motion background"],
    accent: {
      badge: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
      borderHover: "hover:border-rose-500/50",
      glow: "group-hover:shadow-rose-500/15",
      button: "bg-rose-500 text-white hover:bg-rose-400",
    },
  },
];

export const themes: ThemeItem[] = [...imageThemes, ...videoThemes];