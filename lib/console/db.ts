import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | undefined;
let ready: Promise<void> | undefined;

/** Returns the Neon query function, creating the store tables on first use. */
export async function db() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error("DATABASE_URL is not configured.");
  client ??= neon(url);
  const sql = client;
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS bible_orders (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      reference text UNIQUE NOT NULL,
      bible_code text NOT NULL,
      bible_name text NOT NULL,
      email text NOT NULL,
      amount_kobo integer NOT NULL,
      currency text NOT NULL DEFAULT 'NGN',
      status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed')),
      paystack_id text,
      channel text,
      paid_at timestamptz,
      download_token text UNIQUE,
      max_downloads integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
    // One-time download: atomic counter + limited retries for transfers that fail midway
    await sql`ALTER TABLE bible_orders ADD COLUMN IF NOT EXISTS downloads_used integer NOT NULL DEFAULT 0`;
    await sql`ALTER TABLE bible_orders ADD COLUMN IF NOT EXISTS failed_attempts integer NOT NULL DEFAULT 0`;
    await sql`ALTER TABLE bible_orders ALTER COLUMN max_downloads SET DEFAULT 1`;
    await sql`UPDATE bible_orders SET max_downloads = 1 WHERE status <> 'paid' AND max_downloads <> 1`;
    // Orders that were already downloaded before this change keep their history
    // await sql`UPDATE bible_orders o SET downloads_used = (SELECT count(*)::int FROM bible_downloads d WHERE d.order_id = o.id)
    //           WHERE o.downloads_used = 0 AND EXISTS (SELECT 1 FROM bible_downloads d WHERE d.order_id = o.id)`;

    await sql`CREATE INDEX IF NOT EXISTS bible_orders_status_idx ON bible_orders (status, created_at DESC)`;
    await sql`CREATE TABLE IF NOT EXISTS bible_downloads (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      order_id uuid REFERENCES bible_orders(id) ON DELETE SET NULL,
      bible_code text NOT NULL,
      kind text NOT NULL CHECK (kind IN ('paid','free')),
      country text,
      user_agent text,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
    // await sql`CREATE INDEX IF NOT EXISTS bible_downloads_created_idx ON bible_downloads (created_at DESC)`;

    await sql`CREATE INDEX IF NOT EXISTS bible_downloads_created_idx ON bible_downloads (created_at DESC)`;
    // Orders downloaded before the counter existed keep their history
    await sql`UPDATE bible_orders o SET downloads_used = (SELECT count(*)::int FROM bible_downloads d WHERE d.order_id = o.id)
              WHERE o.downloads_used = 0 AND EXISTS (SELECT 1 FROM bible_downloads d WHERE d.order_id = o.id)`;

    await sql`CREATE TABLE IF NOT EXISTS paystack_events (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      event text NOT NULL,
      reference text,
      payload jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;
  })().catch((e) => { ready = undefined; throw e; });
  await ready;
  return sql;
}