import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (site.url || "https://kelzstudio.com").replace(/\/$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/Console", "/console", "/api/", "/media/bible/order"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}