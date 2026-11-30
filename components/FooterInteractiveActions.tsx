"use client";

import { useState } from "react";
import { Check, Copy, Mail, MessageCircle } from "lucide-react";

interface FooterInteractiveActionsProps {
  emailConfigured: boolean;
  emailHref: string;
  emailAddress?: string;
  whatsappConfigured: boolean;
  whatsappHref: string;
}

export function FooterInteractiveActions({
  emailConfigured,
  emailHref,
  emailAddress,
  whatsappConfigured,
  whatsappHref,
}: FooterInteractiveActionsProps) {
  const [copied, setCopied] = useState(false);

  const resolvedEmail =
    emailAddress ||
    (emailHref.startsWith("mailto:") ? emailHref.replace(/^mailto:/, "").split("?")[0] : "");

  async function handleCopyEmail() {
    if (!resolvedEmail) return;
    try {
      await navigator.clipboard.writeText(resolvedEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {whatsappConfigured && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/80 px-3 py-1.5 text-xs font-medium text-fg transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:bg-surface active:scale-[0.98]"
        >
          <MessageCircle
            size={13}
            className="text-brand transition-transform duration-200 group-hover:scale-110"
          />
          <span>WhatsApp Support</span>
        </a>
      )}

      {emailConfigured && (
        <div className="inline-flex items-center overflow-hidden rounded-xl border border-line bg-surface/80 text-xs font-medium text-fg transition-all duration-200 hover:border-brand/60">
          <a
            href={emailHref}
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors hover:bg-surface active:scale-[0.98]"
          >
            <Mail
              size={13}
              className="text-brand transition-transform duration-200 group-hover:scale-110"
            />
            <span>Email Support</span>
          </a>

          {resolvedEmail && (
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={copied ? "Support email copied" : "Copy support email"}
              title={copied ? "Copied!" : `Copy ${resolvedEmail}`}
              className="inline-flex items-center gap-1 border-l border-line px-2.5 py-1.5 text-muted transition-colors hover:bg-surface2 hover:text-fg focus-visible:outline-2 focus-visible:outline-brand"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-emerald-400" />
                  <span className="text-[11px] text-emerald-400">Copied</span>
                </>
              ) : (
                <Copy size={12} />
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}