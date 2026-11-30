import { NextRequest, NextResponse } from "next/server";
import { extname } from "node:path";
import { findBible, findBibleBySlug, isFree, type BiblePlugin } from "@/content/bibles";
import { fetchR2File } from "@/lib/console/r2";
import { claimPaidDownload, releaseDownload, recordFreeDownload, type Claim } from "@/lib/console/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const text = (msg: string, status: number) => new NextResponse(msg, { status });
const meta = (req: NextRequest) => ({
  country: req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry"),
  userAgent: req.headers.get("user-agent"),
});

function headersFor(res: Response, b: BiblePlugin) {
  const h: Record<string, string> = {
    "Content-Type": res.headers.get("content-type") ?? "application/zip",
    "Content-Disposition": `attachment; filename="${b.code}${extname(b.file) || ".zip"}"`,
    "Cache-Control": "no-store, private",
    "X-Robots-Tag": "noindex",
  };
  const len = res.headers.get("content-length");
  if (len) h["Content-Length"] = len;
  return h;
}

/** Streams the file. If the transfer dies before the last byte, the download is handed back. */
function guarded(body: ReadableStream<Uint8Array>, total: number, claim: Claim) {
  const reader = body.getReader();
  let sent = 0, settled = false;
  const fail = async () => { if (!settled) { settled = true; await releaseDownload(claim).catch(() => {}); } };
  return new ReadableStream<Uint8Array>({
    async pull(c) {
      try {
        const { done, value } = await reader.read();
        if (done) { settled = true; c.close(); return; }
        sent += value.byteLength;
        c.enqueue(value);
      } catch (e) { await fail(); c.error(e); }
    },
    async cancel(reason) {
      await reader.cancel(reason).catch(() => {});
      if (total > 0 && sent >= total) settled = true; // client received everything
      else await fail();
    },
  });
}

// FREE: only Bibles with priceUsd === 0
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) return text("Missing slug", 400);
  const bible = findBibleBySlug(slug);
  if (!bible) return text("Bible not found", 404);
  if (!isFree(bible)) return text("Payment required", 402);
  try {
    const file = await fetchR2File(bible.file);
    await recordFreeDownload({ bibleCode: bible.code, ...meta(req) }).catch(() => {});
    return new Response(file.body, { headers: headersFor(file, bible) });
  } catch (e) {
    console.error("[download:free]", e instanceof Error ? e.message : e);
    return text("Could not fetch the file", 502);
  }
}

// PAID: one-time token, claimed atomically before a single byte is sent
export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const token = String(form?.get("token") ?? "");
  if (!/^[a-f0-9]{64}$/.test(token)) return text("Invalid download request", 400);

  const claim = await claimPaidDownload(token, meta(req));
  if (!claim) return text("This download link is invalid, expired, or has already been used.", 410);

  try {
    const bible = findBible(claim.bibleCode);
    if (!bible) throw new Error("Bible missing from catalogue");
    const file = await fetchR2File(bible.file);
    const total = Number(file.headers.get("content-length") ?? 0);
    return new Response(guarded(file.body!, total, claim), { headers: headersFor(file, bible) });
  } catch (e) {
    await releaseDownload(claim).catch(() => {}); // a storage error must not cost the buyer their download
    console.error("[download:paid]", e instanceof Error ? e.message : e);
    return text("Could not fetch the file. Please try again.", 502);
  }
}