import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { guides } from "@/lib/guides";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata({
  title: "Guides PDF - ToolPilot",
  description: "Guides pratiques en francais pour fusionner, compresser et modifier des PDF avec ToolPilot.",
  path: "/guides"
});

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <h1 className="text-4xl font-black text-slate-950">Guides PDF</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
          Des guides courts et pratiques pour utiliser les outils PDF reellement disponibles dans ToolPilot.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {guides.map((guide) => (
            <Link key={guide.slug} href={guide.path} className="card p-6 transition hover:-translate-y-1">
              <h2 className="text-xl font-black text-slate-950">{guide.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{guide.description}</p>
              <span className="mt-5 inline-flex text-sm font-black text-blue-600">Lire le guide</span>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
