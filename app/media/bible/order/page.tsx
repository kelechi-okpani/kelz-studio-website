import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { money } from "@/lib/console/format";
import { fulfil } from "@/lib/console/orders";
import { DownloadButton } from "@/components/media/DownloadButton";
import { CopyReferenceButton } from "@/components/media/CopyReferenceButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bible Plugin Download & Order Status — KelzStudio",
  description:
    "Download your Bible plugin translation for church slides and scripture display after Paystack payment confirmation.",
  robots: { index: false, follow: false },
};

const TOKEN_DAYS = 7; // keep in sync with TOKEN_DAYS in lib/console/orders.ts

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const sp = await searchParams;
  const reference = (sp.reference ?? sp.trxref ?? "").slice(0, 80);
  let order = null;
  let failed = false;

  if (reference) {
    try {
      order = await fulfil(reference);
    } catch (e) {
      console.error("[order]", e instanceof Error ? e.message : e);
      failed = true;
    }
  }

  const expired =
    !!order?.paid_at &&
    Date.now() - new Date(order.paid_at).getTime() > TOKEN_DAYS * 86_400_000;
  const used = !!order && order.downloads >= order.max_downloads;

  return (
    <main className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-72 w-[680px] -translate-x-1/2 rounded-full bg-gradient-to-r from-sky-500/15 via-indigo-500/15 to-amber-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-xl px-5 pb-28 pt-10 animate-[fadeIn_0.4s_ease-out]">
        {!reference || (!order && !failed) ? (
          <State
            icon="x"
            title="Order not found"
            text="We could not locate this Bible plugin order. If your account was debited, reach out with your Paystack receipt so we can check it right away."
            showRetry
          />
        ) : failed || !order ? (
          <State
            icon="clock"
            title="Confirming your payment"
            text="We are still verifying your Paystack payment. Refresh this page in a moment—your Bible plugin download will appear as soon as it clears."
            showRetry
          />
        ) : order.status === "paid" ? (
          <div className="rounded-2xl border border-line bg-surface/95 p-7 shadow-lg transition-all duration-300 sm:p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-500 dark:text-sky-400">
              <CheckCircle2 size={28} />
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-fg">
              Payment confirmed — your Bible plugin is ready
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              <span className="font-semibold text-fg">{order.bible_code}</span> ·{" "}
              {order.bible_name} ·{" "}
              <span className="font-medium text-amber-600 dark:text-amber-400">
                {money(order.amount_kobo, order.currency)}
              </span>
            </p>

            {used ? (
              <div className="mt-6 rounded-xl border border-line bg-surface2/70 p-4 text-sm leading-relaxed text-muted">
                This Bible translation has already been downloaded. Each
                purchase includes <strong className="text-fg">one download</strong>.
                If the file did not save properly on your computer, contact
                support with your reference below.
              </div>
            ) : expired || !order.download_token ? (
              <div className="mt-6 rounded-xl border border-line bg-surface2/70 p-4 text-sm leading-relaxed text-muted">
                This download link has expired after {TOKEN_DAYS} days. Contact
                support with your reference below and we will help you get your
                file.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]">
                  <DownloadButton
                    token={order.download_token}
                    code={order.bible_code}
                  />
                </div>

                <p className="text-xs leading-relaxed text-muted">
                  Save the plugin file somewhere safe—each order includes{" "}
                  <strong className="text-fg">one download</strong>, and this
                  link stays active for{" "}
                  <strong className="text-fg">{TOKEN_DAYS} days</strong> after
                  payment.
                </p>
              </div>
            )}

            <div className="mt-6 space-y-2.5 border-t border-line pt-4 text-xs text-muted">
              <p>
                <strong className="font-medium text-fg">
                  How to use in your slides:
                </strong>{" "}
                Open KelzStudio, go to{" "}
                <strong className="font-medium text-fg">Scriptures</strong>, and
                select{" "}
                <strong className="font-medium text-fg">Import Bible(s)</strong>{" "}
                to start displaying verses on screen.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span>Order reference:</span>
                <CopyReferenceButton reference={order.reference} />
              </div>
            </div>
          </div>
        ) : order.status === "failed" ? (
          <State
            icon="x"
            title="Payment was not completed"
            text="No charge went through. Head back to Bible Plugins whenever you are ready to try again."
          />
        ) : (
          <State
            icon="clock"
            title="Waiting for Paystack confirmation"
            text="We have not received final confirmation from Paystack yet. Refresh this page in a few seconds to unlock your download."
            showRetry
          />
        )}

        <p className="mt-8 text-center text-sm">
          <Link
            href="/media/bible"
            className="group inline-flex items-center gap-1.5 text-glow transition-all duration-200 hover:underline"
          >
            <ArrowLeft
              size={15}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            <span>Back to Bible Plugins</span>
          </Link>
        </p>
      </div>
    </main>
  );
}

function State({
  icon,
  title,
  text,
  showRetry = false,
}: {
  icon: "x" | "clock";
  title: string;
  text: string;
  showRetry?: boolean;
}) {
  const Icon = icon === "x" ? XCircle : Clock;

  return (
    <div className="rounded-2xl border border-line bg-surface/95 p-7 shadow-lg transition-all duration-300 sm:p-8">
      <div
        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${
          icon === "clock"
            ? "bg-amber-500/10 text-amber-500 dark:text-amber-400"
            : "bg-rose-500/10 text-rose-500"
        }`}
      >
        <Icon
          size={28}
          className={icon === "clock" ? "animate-pulse" : undefined}
        />
      </div>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-fg">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>

      {showRetry && (
        <div className="mt-5">
          <Link
            href=""
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface2 px-3.5 py-2 text-xs font-semibold text-fg transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:bg-surface active:scale-[0.98]"
          >
            <RefreshCw size={13} />
            <span>Check status again</span>
          </Link>
        </div>
      )}
    </div>
  );
}