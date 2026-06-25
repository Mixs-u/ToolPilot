import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin",
        "/admin/",
        "/dashboard",
        "/dashboard/",
        "/auth/",
        "/checkout/",
        "/_next/server/"
      ]
    },
    sitemap: siteUrl("/sitemap.xml")
  };
}
