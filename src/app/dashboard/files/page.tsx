import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { LocalFileHistory } from "@/components/LocalFileHistory";
import { UsageCounter } from "@/components/UsageCounter";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-4xl font-black text-slate-950">Mes fichiers</h1>
            <p className="mt-2 max-w-2xl text-slate-600">Historique local des fichiers traités depuis ce navigateur.</p>
          </div>
          <Link href="/tools" className="btn btn-primary">Nouveau traitement</Link>
        </div>
        <div className="mt-6">
          <UsageCounter variant="compact" />
        </div>
        <div className="mt-8">
          <LocalFileHistory />
        </div>
      </main>
    </>
  );
}
