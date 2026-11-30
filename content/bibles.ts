export interface BiblePlugin {
  code: string; slug: string; name: string; language: string;
  priceUsd: number; // 0 = free, 5 = paid
  copyright: string;
  file: string; // object key in your PRIVATE R2 bucket
}

// Only list translations you are licensed to distribute or sell.
export const bibles: BiblePlugin[] = [
  // FREE
  { code: "KJV", slug: "kjv", name: "King James Version", language: "English", priceUsd: 0, copyright: "Public Domain", file: "KJV.ewb" },

  // PAID ($10 each)
  { code: "AMP", slug: "amp", name: "Amplified Bible", language: "English", priceUsd: 10, copyright: "© The Lockman Foundation", file: "AMP.ewb" },
  { code: "AMPC", slug: "ampc", name: "Amplified Bible, Classic Edition", language: "English", priceUsd: 10, copyright: "© The Lockman Foundation", file: "AMPC.ewb" },
  { code: "ASV", slug: "asv", name: "American Standard Version", language: "English", priceUsd: 10, copyright: "1901, Public Domain", file: "ASV.ewb" },
  { code: "GNT", slug: "gnt", name: "Good News Translation", language: "English", priceUsd: 10, copyright: "© American Bible Society", file: "GNT.ewb" },
  { code: "GW", slug: "gw", name: "God's Word Translation", language: "English", priceUsd: 10, copyright: "© God's Word to the Nations", file: "GW.ewb" },
  { code: "HCSB", slug: "hcsb", name: "Holman Christian Standard Bible", language: "English", priceUsd: 10, copyright: "© Holman Bible Publishers", file: "HCSB.ewb" },
  { code: "MSG", slug: "msg", name: "The Message", language: "English", priceUsd: 10, copyright: "© Eugene H. Peterson", file: "MSG.ewb" },
  { code: "NIV1984", slug: "niv1984", name: "New International Version (1984)", language: "English", priceUsd: 10, copyright: "© Biblica, Inc.", file: "NIV1984.ewb" },
  { code: "NIV2011", slug: "niv2011", name: "New International Version (2011)", language: "English", priceUsd: 10, copyright: "© Biblica, Inc.", file: "NIV2011.ewb" },
  { code: "NIVA1984", slug: "niva1984", name: "New International Version Anglicised (1984)", language: "English", priceUsd: 10, copyright: "© Biblica, Inc.", file: "NIVA1984.ewb" },
  { code: "NIVA2011", slug: "niva2011", name: "New International Version Anglicised (2011)", language: "English", priceUsd: 10, copyright: "© Biblica, Inc.", file: "NIVA2011.ewb" },
  { code: "NKJV", slug: "nkjv", name: "New King James Version", language: "English", priceUsd: 10, copyright: "© Thomas Nelson", file: "NKJV.ewb" },
  { code: "NLT", slug: "nlt", name: "New Living Translation", language: "English", priceUsd: 10, copyright: "© Tyndale House Foundation", file: "NLT.ewb" },
  { code: "PIG", slug: "pig", name: "Pidgin Bible", language: "Pidgin", priceUsd: 10, copyright: "Check licence", file: "PIG.ewb" },
  { code: "RVA", slug: "rva", name: "Reina-Valera Antigua", language: "Spanish", priceUsd: 10, copyright: "Check licence", file: "RVA.ewb" },
  { code: "TLB", slug: "tlb", name: "The Living Bible", language: "English", priceUsd: 10, copyright: "© Tyndale House Foundation", file: "TLB.ewb" },
  { code: "TPT", slug: "tpt", name: "The Passion Translation", language: "English", priceUsd: 10, copyright: "© BroadStreet Publishing Group", file: "TPT.ewb" },
];

export const isFree = (b: BiblePlugin) => b.priceUsd === 0;
export const findBible = (code: string) => bibles.find((b) => b.code === code);
export const findBibleBySlug = (slug: string) => bibles.find((b) => b.slug === slug);

/** "USD" if USD is enabled on your Paystack account, otherwise "NGN" (converted with USD_NGN_RATE). */
export const currencyCode = (): "USD" | "NGN" => (process.env.PAYSTACK_CURRENCY === "USD" ? "USD" : "NGN");

/** Amount in minor units (cents or kobo). Decided on the server only. */
/** Amount in minor units (cents or kobo). Decided on the server only. */
export const koboFor = (b: BiblePlugin) => {
  if (b.priceUsd <= 0 || b.priceUsd > 100) throw new Error(`Bad priceUsd for ${b.code}: ${b.priceUsd} (use dollars, e.g. 5)`);
  if (currencyCode() === "USD") return Math.round(b.priceUsd * 100);
  const rate = Number(process.env.USD_NGN_RATE ?? 1500);
  if (!Number.isFinite(rate) || rate < 100 || rate > 10000) throw new Error(`Bad USD_NGN_RATE: ${process.env.USD_NGN_RATE}`);
  return Math.round(b.priceUsd * rate * 100);
};