import { randomBytes } from "node:crypto";
import { db } from "./db";
import { verifyTransaction } from "./paystack";
import { koboFor, currencyCode, type BiblePlugin } from "@/content/bibles";

export interface Order {
  id: string; reference: string; bible_code: string; bible_name: string; email: string;
  amount_kobo: number; currency: string; status: "pending" | "paid" | "failed";
  paid_at: string | null; download_token: string | null; max_downloads: number; created_at: string; downloads: number;
}

export const newReference = () => `KB-${randomBytes(9).toString("hex")}`;

export async function createOrder(bible: BiblePlugin, email: string) {
  const sql = await db();
  const reference = newReference();
  await sql`INSERT INTO bible_orders (reference, bible_code, bible_name, email, amount_kobo, currency, max_downloads)
            VALUES (${reference}, ${bible.code}, ${bible.name}, ${email}, ${koboFor(bible)}, ${currencyCode()}, 1)`;
  return reference;
}

export async function getOrder(by: { reference?: string; token?: string }): Promise<Order | null> {
  const sql = await db();
  const rows = by.token
    ? await sql`SELECT o.*, o.downloads_used AS downloads FROM bible_orders o WHERE o.download_token = ${by.token} LIMIT 1`
    : await sql`SELECT o.*, o.downloads_used AS downloads FROM bible_orders o WHERE o.reference = ${by.reference ?? ""} LIMIT 1`;
  return (rows[0] as unknown as Order) ?? null;
}

/** Confirms a payment with Paystack (never trusting the browser) and marks the order paid. Safe to call repeatedly. */
export async function fulfil(reference: string): Promise<Order | null> {
  const order = await getOrder({ reference });
  if (!order || order.status === "paid") return order;
  const sql = await db();
  const v = await verifyTransaction(reference);
  if (v.status === "success") {
    if (v.amount === order.amount_kobo && v.currency === order.currency) {
      const token = randomBytes(32).toString("hex");
      await sql`UPDATE bible_orders
                SET status = 'paid', paid_at = COALESCE(${v.paidAt}::timestamptz, now()), paystack_id = ${String(v.id)},
                    channel = ${v.channel}, download_token = COALESCE(download_token, ${token})
                WHERE reference = ${reference} AND status <> 'paid'`;
    } else {
      // Paid, but not the amount we asked for. Stays pending (no download) so you can review it by hand.
      console.error("[fulfil] amount/currency mismatch", { reference, expected: [order.amount_kobo, order.currency], got: [v.amount, v.currency] });
    }
  } else if (v.status === "failed" || v.status === "reversed") {
    await sql`UPDATE bible_orders SET status = 'failed' WHERE reference = ${reference} AND status = 'pending'`;
  }
  return getOrder({ reference });
}

const TOKEN_DAYS = 7;
const MAX_RETRIES = 3; // how many times a broken transfer can hand the download back

export interface Claim { orderId: string; logId: string; bibleCode: string }

/**
 * Atomically claims the single download in ONE statement. Under any number of
 * simultaneous requests only one can win. Returns null if unpaid, used up or expired.
 */
export async function claimPaidDownload(token: string, meta: { country: string | null; userAgent: string | null }): Promise<Claim | null> {
  const sql = await db();
  const ua = meta.userAgent?.slice(0, 300) ?? null;
  const rows = await sql`
    WITH claim AS (
      UPDATE bible_orders SET downloads_used = downloads_used + 1
      WHERE download_token = ${token} AND status = 'paid'
        AND downloads_used < max_downloads
        AND paid_at > now() - make_interval(days => ${TOKEN_DAYS}::int)
      RETURNING id, bible_code
    )
    INSERT INTO bible_downloads (order_id, bible_code, kind, country, user_agent)
    SELECT id, bible_code, 'paid', ${meta.country}::text, ${ua}::text FROM claim
    RETURNING id, order_id, bible_code`;
  const r = rows[0] as { id: string; order_id: string; bible_code: string } | undefined;
  return r ? { orderId: r.order_id, logId: String(r.id), bibleCode: r.bible_code } : null;
}

/** Hands the download back if the file never finished sending (limited to MAX_RETRIES per order). */
export async function releaseDownload(c: Claim) {
  const sql = await db();
  await sql`
    WITH r AS (
      UPDATE bible_orders SET downloads_used = greatest(downloads_used - 1, 0), failed_attempts = failed_attempts + 1
      WHERE id = ${c.orderId}::uuid AND failed_attempts < ${MAX_RETRIES}::int
      RETURNING id
    )
    DELETE FROM bible_downloads WHERE id = ${c.logId}::bigint AND EXISTS (SELECT 1 FROM r)`;
}

/** Free Bibles: just log it. */
export async function recordFreeDownload(opts: { bibleCode: string; country: string | null; userAgent: string | null }) {
  const sql = await db();
  const ua = opts.userAgent?.slice(0, 300) ?? null;
  await sql`INSERT INTO bible_downloads (bible_code, kind, country, user_agent) VALUES (${opts.bibleCode}, 'free', ${opts.country}, ${ua})`;
}