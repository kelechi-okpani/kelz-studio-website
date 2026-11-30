import { AwsClient } from "aws4fetch";

/** Accepts an object key or a full URL and returns the key. */
export function toKey(file: string) {
  if (!/^https?:\/\//i.test(file)) return file.replace(/^\/+/, "");
  const path = decodeURIComponent(new URL(file).pathname).replace(/^\/+/, "");
  const bucket = process.env.R2_BUCKET ?? "";
  return path.startsWith(bucket + "/") ? path.slice(bucket.length + 1) : path;
}

/** Fetches a file from the PRIVATE R2 bucket using signed headers. The caller streams it to the visitor. */
export async function fetchR2File(file: string) {
  const { R2_ACCOUNT_ID: account, R2_ACCESS_KEY_ID: accessKeyId, R2_SECRET_ACCESS_KEY: secretAccessKey, R2_BUCKET: bucket } = process.env;

  const missing = Object.entries({
    R2_ACCOUNT_ID: account,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
    R2_BUCKET: bucket,
  })
    .filter(([, v]) => !v?.trim())
    .map(([k]) => k);
  if (missing.length) throw new Error(`Missing env: ${missing.join(", ")}`);

  const client = new AwsClient({
    accessKeyId: accessKeyId!.trim(),
    secretAccessKey: secretAccessKey!.trim(),
    service: "s3",
    region: "auto",
  });

  const rawKey = toKey(file);
  const key = rawKey.split("/").map(encodeURIComponent).join("/");
  const res = await client.fetch(
    `https://${account!.trim()}.r2.cloudflarestorage.com/${bucket!.trim()}/${key}`,
    { method: "GET" },
  );

  if (!res.ok || !res.body) {
    const detail = (await res.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 200);
    throw new Error(`R2 fetch failed: ${res.status} for key "${rawKey}" in bucket "${bucket!.trim()}" ${detail}`);
  }
  return res;
}