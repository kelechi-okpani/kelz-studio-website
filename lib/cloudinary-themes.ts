import "server-only";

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
  context?: {
    custom?: {
      title?: string;
      caption?: string;
      summary?: string;
      category?: string;
    };
  };
  created_at?: string;
}

interface CloudinaryListResponse {
  resources?: CloudinaryResource[];
  next_cursor?: string;
}

interface CloudinaryListResponse {
  resources?: CloudinaryResource[];
}

function getCloudinaryConfig() {
  const cloudName = (
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    ""
  ).trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      `Missing Cloudinary server credentials (cloudName=${Boolean(cloudName)}, apiKey=${Boolean(apiKey)}, apiSecret=${Boolean(apiSecret)}). Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local and restart Next.js.`
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function formatTitleFromName(rawName: string): string {
  const leaf = rawName.split("/").pop() || rawName;
  return leaf
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

function normalizeCategory(
  raw?: string
): "Worship & Songs" | "Scriptures" | "Presentations & Events" {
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

  if (options?.transform?.trim()) {
    segments.push(options.transform.trim());
  }

  if (options?.download) {
    const baseName = cleanId.split("/").pop() || "media";
    segments.push(`fl_attachment:${encodeURIComponent(baseName)}`);
  } else if (
    resourceType === "image" &&
    !segments.some((s) => s.includes("f_"))
  ) {
    segments.push("f_auto");
  }

  const transformSegment =
    segments.length > 0 ? `${segments.join(",")}/` : "";

  const extSuffix =
    options?.download || resourceType === "video" ? `.${cleanExt}` : "";

  return `https://res.cloudinary.com/${cloudName}/${resourceType}/upload/${transformSegment}${cleanId}${extSuffix}`;
}

export function buildLiveVideoPosterUrl(
  cloudName: string,
  publicId: string
): string {
  const cleanId = publicId.replace(/^\/+|\/+$/g, "");
  return `https://res.cloudinary.com/${cloudName}/video/upload/so_0,f_jpg,q_auto,w_960/${cleanId}.jpg`;
}

function describeFetchError(err: unknown, endpoint: string): string {
  if (err instanceof Error) {
    const cause = err.cause as
      | { code?: string; message?: string; syscall?: string; hostname?: string }
      | undefined;
    const causeDetails = cause
      ? ` [cause: ${cause.code ?? ""} ${cause.syscall ?? ""} ${cause.hostname ?? ""} ${cause.message ?? ""}]`.trim()
      : "";
    return `${err.message} (${endpoint})${causeDetails}`;
  }
  return `${String(err)} (${endpoint})`;
}

function matchesTargetFolder(
  item: CloudinaryResource,
  folderPath: string
): boolean {
  const normalizedTarget = folderPath.replace(/^\/+|\/+$/g, "").toLowerCase();
  const assetFolder = (item.asset_folder ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
  const fixedFolder = (item.folder ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
  const publicId = (item.public_id ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();

  if (assetFolder === normalizedTarget || fixedFolder === normalizedTarget) {
    return true;
  }
  if (publicId.startsWith(`${normalizedTarget}/`)) {
    return true;
  }
  return false;
}


async function fetchResourcesByFolder(
  resourceType: "image" | "video",
  folderPath: string
): Promise<LiveThemeAsset[]> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();

  const authHeader = `Basic ${Buffer.from(
    `${apiKey}:${apiSecret}`
  ).toString("base64")}`;

  const cleanFolder = folderPath.replace(/^\/+|\/+$/g, "");

  const baseUrl = `https://api.cloudinary.com/v1_1/${cloudName}`;

  async function fetchAllPages(
    endpoint: string,
    initialParams: URLSearchParams
  ): Promise<CloudinaryResource[]> {
    const allResources: CloudinaryResource[] = [];
    let nextCursor: string | undefined;

    do {
      const params = new URLSearchParams(initialParams);

      if (nextCursor) {
        params.set("next_cursor", nextCursor);
      }

      const url = `${endpoint}?${params.toString()}`;

      let response: Response;

      try {
        response = await fetch(url, {
          headers: {
            Authorization: authHeader,
          },
          cache: "no-store",
        });
      } catch (error) {
        throw new Error(describeFetchError(error, url));
      }

      if (!response.ok) {
        const body = await response.text().catch(() => "");

        throw new Error(
          `Cloudinary API error ${response.status}: ${body}`
        );
      }

      const data = (await response.json()) as CloudinaryListResponse;

      if (Array.isArray(data.resources)) {
        allResources.push(...data.resources);
      }

      nextCursor = data.next_cursor;
    } while (nextCursor);

    return allResources;
  }

  let resources: CloudinaryResource[] = [];

  // First try Dynamic Folder mode.
  const assetFolderEndpoint = `${baseUrl}/resources/by_asset_folder`;

  const assetFolderParams = new URLSearchParams({
    asset_folder: cleanFolder,
    max_results: "500",
    context: "true",
    tags: "true",
  });

  try {
    resources = await fetchAllPages(
      assetFolderEndpoint,
      assetFolderParams
    );

    // Cloudinary returns both images and videos from this endpoint.
    resources = resources.filter(
      (item) => item.resource_type === resourceType
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    // Only fall back when the endpoint is unavailable,
    // which is expected in legacy Fixed Folder mode.
    if (!message.includes("404")) {
      throw error;
    }

    console.log(
      `Cloudinary is using Fixed Folder mode for ${cleanFolder}. Using public_id prefix lookup.`
    );

    const fallbackEndpoint =
      `${baseUrl}/resources/${resourceType}/upload`;

    const fallbackParams = new URLSearchParams({
      prefix: `${cleanFolder}/`,
      max_results: "500",
      context: "true",
      tags: "true",
    });

    resources = await fetchAllPages(
      fallbackEndpoint,
      fallbackParams
    );

    // Prevent similarly named folders from being included.
    resources = resources.filter((item) =>
      matchesTargetFolder(item, cleanFolder)
    );
  }

  return resources
    .filter(
      (item): item is CloudinaryResource & { public_id: string } =>
        Boolean(item?.public_id)
    )
    .map((item) => {
      const custom = item.context?.custom ?? {};

      const title =
        custom.title?.trim() ||
        formatTitleFromName(
          item.display_name || item.public_id
        );

      const summary =
        custom.summary?.trim() ||
        custom.caption?.trim() ||
        `${title} ${resourceType} asset from Cloudinary.`;

      const ext = (
        item.format ||
        (resourceType === "video" ? "mp4" : "jpg")
      ).toLowerCase();

      const leafName = (
        item.display_name ||
        item.public_id.split("/").pop() ||
        item.asset_id ||
        "media"
      ).replace(/\.[^/.]+$/, "");

      const resolution =
        item.width && item.height
          ? `${item.width}×${item.height}`
          : "Original";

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

        previewUrl: buildLiveMediaUrl(
          cloudName,
          resourceType,
          item.public_id,
          ext,
          {
            transform:
              resourceType === "video"
                ? "q_auto,vc_auto,w_960"
                : "q_auto,w_960",
          }
        ),

        posterUrl:
          resourceType === "video"
            ? buildLiveVideoPosterUrl(
                cloudName,
                item.public_id
              )
            : undefined,

        downloadUrl: buildLiveMediaUrl(
          cloudName,
          resourceType,
          item.public_id,
          ext,
          {
            download: true,
          }
        ),

        downloadFileName: `${leafName}.${ext}`,
        summary,
        tags: Array.isArray(item.tags) ? item.tags : [],
        createdAt: item.created_at ?? "",
      };
    });
}

export async function getLiveThemeMedia(): Promise<{
  imageThemes: LiveThemeAsset[];
  videoThemes: LiveThemeAsset[];
  lowerThirdThemes: LiveThemeAsset[];
  error?: string;
}> {
  const [imageResult, videoResult, lowerThirdImages, lowerThirdVideos] =
    await Promise.allSettled([
      fetchResourcesByFolder("image", "kelzstudio/themes/images"),
      fetchResourcesByFolder("video", "kelzstudio/themes/videos"),
      fetchResourcesByFolder("image", "kelzstudio/themes/lower-thirds"),
      fetchResourcesByFolder("video", "kelzstudio/themes/lower-thirds"),
    ]);

  const imageThemes =
    imageResult.status === "fulfilled" ? imageResult.value : [];
  const videoThemes =
    videoResult.status === "fulfilled" ? videoResult.value : [];

  const lowerThirdThemes = [
    ...(lowerThirdImages.status === "fulfilled" ? lowerThirdImages.value : []),
    ...(lowerThirdVideos.status === "fulfilled" ? lowerThirdVideos.value : []),
  ];

  const errors = [imageResult, videoResult, lowerThirdImages, lowerThirdVideos]
    .filter((r): r is PromiseRejectedResult => r.status === "rejected")
    .map((r) =>
      r.reason instanceof Error ? r.reason.message : String(r.reason)
    );

  return {
    imageThemes,
    videoThemes,
    lowerThirdThemes,
    ...(errors.length > 0 ? { error: errors.join(" | ") } : {}),
  };
}