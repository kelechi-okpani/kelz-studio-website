import "server-only";
import { unstable_cache } from "next/cache";

export interface LiveThemeAsset {
  id: string;
  assetId: string;
  publicId: string;
  title: string;
  category: "Worship & Songs" | "Scriptures" | "Presentations & Events";
  mediaType: "image" | "video";
  format: string;
  resolution: string;
  previewUrl: string;
  posterUrl?: string;
  downloadUrl: string;
  downloadFileName: string;
  summary: string;
  tags: string[];
  createdAt: string;
}

interface CloudinaryResource {
  asset_id?: string;
  public_id?: string;
  display_name?: string;
  asset_folder?: string;
  folder?: string;
  format?: string;
  resource_type?: "image" | "video";
  width?: number;
  height?: number;
  tags?: string[];
  context?: { custom?: { title?: string; caption?: string; summary?: string; category?: string } };
  created_at?: string;
}

interface CloudinaryListResponse {
  resources?: CloudinaryResource[];
  next_cursor?: string;
}

class CloudinaryApiError extends Error {
  constructor(public status: number, body: string) {
    super(`Cloudinary API error ${status}: ${body.slice(0, 200)}`);
  }
}


export const revalidate = 300;
const CACHE_SECONDS = 300; // visitors get cached data for 1 hour
const COOL_DOWN_MS = 60_000; // after a failure, don't retry for 60s
const REQUEST_TIMEOUT_MS = 8000;

function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      `Missing Cloudinary server credentials (cloudName=${Boolean(cloudName)}, apiKey=${Boolean(apiKey)}, apiSecret=${Boolean(apiSecret)}).`
    );
  }
  return { cloudName, apiKey, apiSecret };
}

function formatTitleFromName(rawName: string): string {
  const leaf = rawName.split("/").pop() || rawName;
  return leaf.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase()).trim();
}

function normalizeCategory(raw?: string): "Worship & Songs" | "Scriptures" | "Presentations & Events" {
  if (raw === "Scriptures") return "Scriptures";
  if (raw === "Presentations & Events") return "Presentations & Events";
  return "Worship & Songs";
}

export function buildLiveMediaUrl(
  cloudName: string,
  resourceType: "image" | "video",
  publicId: string,
  format: string,
  options?: { download?: boolean; transform?: string }
): string {
  const cleanId = publicId.replace(/^\/+|\/+$/g, "");
  const cleanExt = format.replace(/^\./, "").toLowerCase();
  const segments: string[] = [];

  if (options?.transform?.trim()) segments.push(options.transform.trim());

  if (options?.download) {
    const baseName = cleanId.split("/").pop() || "media";
    segments.push(`fl_attachment:${encodeURIComponent(baseName)}`);
  } else if (resourceType === "image" && !segments.some((s) => s.includes("f_"))) {
    segments.push("f_auto");
  }

  const transformSegment = segments.length > 0 ? `${segments.join(",")}/` : "";
  const extSuffix = options?.download || resourceType === "video" ? `.${cleanExt}` : "";
  return `https://res.cloudinary.com/${cloudName}/${resourceType}/upload/${transformSegment}${cleanId}${extSuffix}`;
}

export function buildLiveVideoPosterUrl(cloudName: string, publicId: string): string {
  const cleanId = publicId.replace(/^\/+|\/+$/g, "");
  return `https://res.cloudinary.com/${cloudName}/video/upload/so_0,f_jpg,q_auto,w_960/${cleanId}.jpg`;
}

function matchesTargetFolder(item: CloudinaryResource, folderPath: string): boolean {
  const target = folderPath.replace(/^\/+|\/+$/g, "").toLowerCase();
  const assetFolder = (item.asset_folder ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
  const fixedFolder = (item.folder ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
  const publicId = (item.public_id ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
  return assetFolder === target || fixedFolder === target || publicId.startsWith(`${target}/`);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** One request with a timeout and a single retry for network failures (DNS, reset, timeout). */
async function fetchJson(url: string, authHeader: string): Promise<CloudinaryListResponse> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { Authorization: authHeader },
        cache: "no-store", // caching is handled once, around the whole folder load
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) throw new CloudinaryApiError(res.status, await res.text().catch(() => ""));
      return (await res.json()) as CloudinaryListResponse;
    } catch (e) {
      if (e instanceof CloudinaryApiError) throw e; // real API answers are not retried
      lastError = e;
      if (attempt === 0) await sleep(500);
    }
  }
  throw lastError;
}

async function fetchAllPages(endpoint: string, initialParams: URLSearchParams, authHeader: string) {
  const all: CloudinaryResource[] = [];
  let nextCursor: string | undefined;
  do {
    const params = new URLSearchParams(initialParams);
    if (nextCursor) params.set("next_cursor", nextCursor);
    const data = await fetchJson(`${endpoint}?${params.toString()}`, authHeader);
    if (Array.isArray(data.resources)) all.push(...data.resources);
    nextCursor = data.next_cursor;
  } while (nextCursor);
  return all;
}

/** Throws on failure. Never called directly by pages; see loadFolder below. */
async function fetchResourcesByFolder(resourceType: "image" | "video", folderPath: string): Promise<LiveThemeAsset[]> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const authHeader = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`;
  const cleanFolder = folderPath.replace(/^\/+|\/+$/g, "");
  const baseUrl = `https://api.cloudinary.com/v1_1/${cloudName}`;

  let resources: CloudinaryResource[];

  try {
    // Dynamic Folder mode
    resources = await fetchAllPages(
      `${baseUrl}/resources/by_asset_folder`,
      new URLSearchParams({ asset_folder: cleanFolder, max_results: "500", context: "true", tags: "true" }),
      authHeader
    );
    resources = resources.filter((item) => item.resource_type === resourceType);
  } catch (error) {
    // Only a real 404 means "Fixed Folder mode"; network errors must not fall through
    if (!(error instanceof CloudinaryApiError && error.status === 404)) throw error;

    resources = await fetchAllPages(
      `${baseUrl}/resources/${resourceType}/upload`,
      new URLSearchParams({ prefix: `${cleanFolder}/`, max_results: "500", context: "true", tags: "true" }),
      authHeader
    );
    resources = resources.filter((item) => matchesTargetFolder(item, cleanFolder));
  }

  return resources
    .filter((item): item is CloudinaryResource & { public_id: string } => Boolean(item?.public_id))
    .map((item) => {
      const custom = item.context?.custom ?? {};
      const title = custom.title?.trim() || formatTitleFromName(item.display_name || item.public_id);
      const summary = custom.summary?.trim() || custom.caption?.trim() || `${title} ${resourceType} asset from Cloudinary.`;
      const ext = (item.format || (resourceType === "video" ? "mp4" : "jpg")).toLowerCase();
      const leafName = (item.display_name || item.public_id.split("/").pop() || item.asset_id || "media").replace(/\.[^/.]+$/, "");
      const resolution = item.width && item.height ? `${item.width}×${item.height}` : "Original";
      const assetId = item.asset_id || item.public_id;

      return {
        id: assetId,
        assetId,
        publicId: item.public_id,
        title,
        category: normalizeCategory(custom.category),
        mediaType: resourceType,
        format: ext.toUpperCase(),
        resolution,
        previewUrl: buildLiveMediaUrl(cloudName, resourceType, item.public_id, ext, {
          transform: resourceType === "video" ? "q_auto,vc_auto,w_960" : "q_auto,w_960",
        }),
        posterUrl: resourceType === "video" ? buildLiveVideoPosterUrl(cloudName, item.public_id) : undefined,
        downloadUrl: buildLiveMediaUrl(cloudName, resourceType, item.public_id, ext, { download: true }),
        downloadFileName: `${leafName}.${ext}`,
        summary,
        tags: Array.isArray(item.tags) ? item.tags : [],
        createdAt: item.created_at ?? "",
      };
    });
}

// Cached for 1 hour. If the fetch throws, nothing is cached and loadFolder falls back.
const cachedFetch = unstable_cache(fetchResourcesByFolder, ["cloudinary-theme-folder"], { revalidate: CACHE_SECONDS });

const lastGood = new Map<string, LiveThemeAsset[]>();
const lastFailure = new Map<string, number>();

/** Never throws. Returns fresh data, else the last good copy, else an empty list. */
async function loadFolder(resourceType: "image" | "video", folder: string): Promise<LiveThemeAsset[]> {
  const key = `${resourceType}:${folder}`;

  const failedAt = lastFailure.get(key);
  if (failedAt && Date.now() - failedAt < COOL_DOWN_MS) return lastGood.get(key) ?? [];

  try {
    const data = await cachedFetch(resourceType, folder);
    lastGood.set(key, data);
    lastFailure.delete(key);
    return data;
  } catch (e) {
    lastFailure.set(key, Date.now());
    const code = (e as { cause?: { code?: string } })?.cause?.code;
    console.error(`[cloudinary:${key}]`, code ?? (e instanceof Error ? e.message : e)); // server log only
    return lastGood.get(key) ?? [];
  }
}

export async function getLiveThemeMedia(): Promise<{
  imageThemes: LiveThemeAsset[];
  videoThemes: LiveThemeAsset[];
  lowerThirdThemes: LiveThemeAsset[];
  error?: string; // kept so existing pages still compile; it is never set now
}> {
  const [imageThemes, videoThemes, ltImages, ltVideos] = await Promise.all([
    loadFolder("image", "kelzstudio/themes/images"),
    loadFolder("video", "kelzstudio/themes/videos"),
    loadFolder("image", "kelzstudio/themes/lower-thirds"),
    loadFolder("video", "kelzstudio/themes/lower-thirds"),
  ]);

  return { imageThemes, videoThemes, lowerThirdThemes: [...ltImages, ...ltVideos] };
}