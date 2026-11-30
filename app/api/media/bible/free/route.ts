import { NextResponse } from "next/server";
import { findBible, findBibleBySlug, isFree } from "@/content/bibles";
import { recordFreeDownload } from "@/lib/console/orders";
import { fetchR2File } from "@/lib/console/r2";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const slug = params.get("slug");
  const code = params.get("code");

  // Accepts ?slug=kjv (preferred) or the old ?code=KJV
  const bible = slug ? findBibleBySlug(slug) : code ? findBible(code.toUpperCase()) : undefined;
  if (!bible) return fail("Not found.", 404);
  if (!isFree(bible)) return fail("Payment required.", 402); // paid Bibles can never be served here

  try {
    // Fetch first, so a storage error is never logged as a download
    const file = await fetchR2File(bible.file);

    await recordFreeDownload({
      bibleCode: bible.code,
      country: req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry"),
      userAgent: req.headers.get("user-agent"),
    }).catch((e) => console.error("[free-download:log]", e instanceof Error ? e.message : e));

    const ext = bible.file.split(".").pop() ?? "zip";
    const headers: Record<string, string> = {
      "Content-Type": file.headers.get("content-type") ?? "application/zip",
      "Content-Disposition": `attachment; filename="${bible.code}-KelzStudio-Bible.${ext}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    };
    const len = file.headers.get("content-length");
    if (len && !file.headers.get("content-encoding")) headers["Content-Length"] = len;

    return new Response(file.body, { headers });
  } catch (e) {
    console.error("[free-download]", e instanceof Error ? e.message : e);
    return fail("The download is unavailable right now. Please try again.", 503);
  }
}