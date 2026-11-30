"use client";
import { useState } from "react";
import { Download } from "lucide-react";

export function DownloadButton({ token, code }: { token: string; code: string }) {
  const [started, setStarted] = useState(false);
  return (
    <form method="POST" action="/api/media/bible/download" onSubmit={() => setStarted(true)}>
      <input type="hidden" name="token" value={token} />
      <button type="submit" disabled={started} className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 disabled:opacity-60">
        <Download size={16} /> {started ? "Download started…" : `Download ${code}`}
      </button>
      {started && (
        <p className="mt-3 text-sm text-muted">
          Your download should begin shortly. If it fails to save, refresh this page. Your download is returned automatically when a transfer is interrupted.
        </p>
      )}
    </form>
  );
}