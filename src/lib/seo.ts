import type { Metadata } from "next";
import { appUrl } from "@/lib/config";

export const siteName = "ToolPilot";

export function siteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : "/" + path;
  return appUrl() + (normalized === "/" ? "" : normalized);
}

export function publicMetadata({
  title,
  description,
  path
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = siteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName,
      locale: "fr_FR",
      type: "website"
    },
    twitter: {
      card: "summary",
      title,
      description
    }
  };
}

export const noIndexMetadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false
    }
  }
};

export function jsonLd(data: Record<string, unknown>) {
  return {
    __html: JSON.stringify(data).replace(/</g, "\\u003c")
  };
}
