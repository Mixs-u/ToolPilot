import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { sitemapToolPages } from "@/lib/tool-pages";

const staticRoutes = [
  "/",
  "/tools",
  "/guides",
  "/pricing",
  "/confidentialite-et-securite",
  "/politique-de-confidentialite",
  "/conditions-utilisation"
];

const guideRoutes = [
  "/guides/fusionner-plusieurs-pdf",
  "/guides/compresser-pdf-sans-perdre-qualite",
  "/guides/supprimer-page-pdf"
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [...staticRoutes, ...sitemapToolPages.map((page) => page.path), ...guideRoutes].map((path) => ({
    url: siteUrl(path),
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.startsWith("/guides/") ? 0.6 : 0.8
  }));
}
