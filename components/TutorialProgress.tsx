"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

export function TutorialReadingBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      setProgress(pct);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed left-0 top-0 z-40 h-1 w-full bg-line/40"
    >
      <div
        className="h-full bg-gradient-to-r from-amber-500 via-fuchsia-500 to-cyan-500 transition-[width] duration-150"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function StepCheckButton({
  stepNumber,
  slug,
}: {
  stepNumber: number;
  slug: string;
}) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`kelz-guide-${slug}`) || "[]");
      if (Array.isArray(saved) && saved.includes(stepNumber)) {
        setDone(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [slug, stepNumber]);

  const toggle = () => {
    setDone((prev) => {
      const next = !prev;
      try {
        const saved: number[] = JSON.parse(
          localStorage.getItem(`kelz-guide-${slug}`) || "[]"
        );
        const updated = next
          ? Array.from(new Set([...saved, stepNumber]))
          : saved.filter((n) => n !== stepNumber);
        localStorage.setItem(`kelz-guide-${slug}`, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={done}
      aria-label={done ? `Mark step ${stepNumber} incomplete` : `Mark step ${stepNumber} complete`}
      className={`group flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-all duration-200 ${
        done
          ? "bg-emerald-500 text-white shadow-sm scale-105"
          : "bg-brand text-on-brand hover:scale-105"
      }`}
    >
      {done ? (
        <CheckCircle2 size={18} />
      ) : (
        <span className="inline-flex items-center gap-0.5">
          {stepNumber}
          <Circle size={0} className="sr-only" />
        </span>
      )}
    </button>
  );
}