"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyReferenceButton({ reference }: { reference: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Reference copied" : "Copy order reference"}
      className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface2 px-2 py-1 font-mono text-[11px] text-fg transition-all duration-200 hover:border-brand/60 hover:bg-surface active:scale-[0.98]"
    >
      <span>{reference}</span>
      {copied ? (
        <Check size={12} className="text-sky-500 dark:text-sky-400" />
      ) : (
        <Copy size={12} className="text-muted" />
      )}
    </button>
  );
}