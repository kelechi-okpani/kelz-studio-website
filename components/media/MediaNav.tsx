"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/media", label: "Overview" },
  { href: "/media/bible", label: "Bible Plugins" },
  // { href: "/media/themes", label: "Themes" },
  { href: "/media/backgrounds", label: "Backgrounds" },
];

export function MediaNav() {
  const path = usePathname();

  return (
    <nav
      aria-label="Media resources"
      className="inline-flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-line/80 bg-surface/80 p-1.5 backdrop-blur-md"
    >
      {tabs.map((tab) => {
        const isActive =
          tab.href === "/media"
            ? path === "/media"
            : path === tab.href || path.startsWith(`${tab.href}/`);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              isActive
                ? "bg-brand text-on-brand shadow-sm"
                : "text-muted hover:bg-surface2 hover:text-fg"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}