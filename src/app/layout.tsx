import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { jsonLd, siteUrl } from "@/lib/seo";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl("/")),
  title: {
    default: "ToolPilot - Outils PDF en ligne",
    template: "%s"
  },
  description: "Fusionnez, compressez, convertissez et organisez vos PDF avec des outils en ligne clairs.",
  applicationName: "ToolPilot",
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ToolPilot",
    url: siteUrl("/")
  };

  return (
    <html lang="fr">
      <body className={inter.className}>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organization)} />
        <AnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
