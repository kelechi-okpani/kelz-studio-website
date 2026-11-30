import { NextResponse } from "next/server";
import { db } from "@/lib/console/db";
import { fulfil } from "@/lib/console/orders";
import { validWebhookSignature } from "@/lib/console/paystack";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Set this URL in your Paystack dashboard: https://YOUR-DOMAIN/api/paystack/webhook
export async function POST(req: Request) {
  const raw = await req.text(); // the signature is computed over the raw body, so read it before parsing

  try {
    if (!validWebhookSignature(raw, req.headers.get("x-paystack-signature"))) {
      return new NextResponse("Invalid signature", { status: 401 });
    }
  } catch (e) {
    console.error("[webhook:signature]", e instanceof Error ? e.message : e);
    return new NextResponse("Error", { status: 500 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new NextResponse("Bad payload", { status: 400 }); // retrying cannot fix this
  }

  const reference = typeof event.data?.reference === "string" ? event.data.reference.slice(0, 80) : null;

  try {
    // Fulfil first: re-verifies with Paystack before marking the order paid
    if (event.event === "charge.success" && reference) await fulfil(reference);
  } catch (e) {
    console.error("[webhook:fulfil]", e instanceof Error ? e.message : e);
    return new NextResponse("Error", { status: 500 }); // Paystack retries on non-2xx
  }

  // Audit log is best-effort and must never block a payment
  try {
    const sql = await db();
    await sql`INSERT INTO paystack_events (event, reference, payload) VALUES (${event.event ?? "unknown"}, ${reference}, ${raw}::jsonb)`;
  } catch (e) {
    console.error("[webhook:log]", e instanceof Error ? e.message : e);
  }

  return NextResponse.json({ ok: true });
}