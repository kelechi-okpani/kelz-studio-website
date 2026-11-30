"use client";

import { useEffect } from "react";

export function ReleasesMotion() {
  useEffect(() => {
    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-rel-anim]")
    );

    els.forEach((el, idx) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
      el.style.transition =
        "opacity 420ms ease, transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transitionDelay = `${Math.min(idx * 55, 320)}ms`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.style.opacity = "1";
            target.style.transform = "translateY(0)";
            observer.unobserve(target);
          }
        }
      },
      { threshold: 0.06 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}