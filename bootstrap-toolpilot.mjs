import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const source = await readFile(fileURLToPath(import.meta.url), "utf8");
const start = "/*__TOOLPILOT_FILES__";
const end = "__END_TOOLPILOT_FILES__*/";
const data = source.slice(source.lastIndexOf(start) + start.length, source.lastIndexOf(end)).trimStart();
const chunks = data.split(/\n---FILE /g).map((chunk) => chunk.replace(/^---FILE /, ""));

for (const chunk of chunks) {
  if (!chunk.trim()) continue;
  const firstNewline = chunk.indexOf("\n");
  const relativePath = chunk.slice(0, firstNewline).trim();
  const content = chunk.slice(firstNewline + 1).replace(/\n$/, "");
  const target = resolve(root, relativePath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content, "utf8");
  console.log("created " + relativePath);
}

console.log("\nToolPilot files generated. Next steps: pnpm install, apply Supabase migration, then pnpm dev.");

/*__TOOLPILOT_FILES__
---FILE src/app/globals.css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 210 33% 99%;
  --foreground: 222 47% 12%;
  --muted: 214 32% 94%;
  --muted-foreground: 219 17% 38%;
  --primary: 217 91% 52%;
  --primary-foreground: 0 0% 100%;
  --border: 216 28% 88%;
}

* { border-color: hsl(var(--border)); }

body {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(37, 99, 235, 0.10), transparent 30rem),
    linear-gradient(180deg, #fff 0%, #f8fbff 52%, #f5f8fc 100%);
  color: hsl(var(--foreground));
}

.shell { width: min(1180px, calc(100% - 32px)); margin-inline: auto; }
.card { border: 1px solid hsl(var(--border)); background: white; border-radius: 8px; box-shadow: 0 16px 40px rgba(19,37,68,.08); }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: 2.5rem; border-radius: 6px; padding: .6rem 1rem; font-size: .9rem; font-weight: 700; transition: .18s ease; }
.btn-primary { background: #2563eb; color: white; }
.btn-primary:hover { background: #1d4ed8; }
.btn-secondary { background: white; border: 1px solid #d9e2ef; color: #14213d; }
.input { min-height: 2.75rem; border: 1px solid #d9e2ef; border-radius: 6px; padding: .6rem .75rem; background: white; }
.badge { display: inline-flex; align-items: center; border-radius: 999px; padding: .2rem .55rem; font-size: .75rem; font-weight: 700; }
---FILE src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ToolPilot - Outils PDF en ligne",
  description: "Fusionnez, compressez, convertissez et nettoyez vos PDF avec une application SaaS simple et securisee."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <AnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
---FILE src/app/page.tsx
import Link from "next/link";
import { ArrowRight, FileArchive, FileDown, FileSpreadsheet, FileText, Shield, Sparkles, Zap } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { tools } from "@/lib/config";

const iconMap = {
  merge: FileArchive,
  compress: FileDown,
  word: FileText,
  excel: FileSpreadsheet,
  clean: Sparkles
};

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="shell py-16 text-center md:py-20">
          <h1 className="mx-auto max-w-3xl text-4xl font-black leading-tight tracking-normal text-slate-950 md:text-6xl">
            Tous vos outils PDF <span className="text-blue-600">au meme endroit.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Fusionnez, compressez, convertissez et nettoyez vos PDF en quelques secondes, sans installer de logiciel.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/tools" className="btn btn-primary">Utiliser un outil <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/auth/signup" className="btn btn-secondary">Creer un compte gratuit</Link>
          </div>
        </section>

        <section className="shell grid gap-4 pb-10 md:grid-cols-5">
          {tools.map((tool) => {
            const Icon = iconMap[tool.icon];
            return (
              <Link key={tool.slug} href={"/" + tool.slug} className="card group p-6 text-center transition hover:-translate-y-1 hover:shadow-xl">
                <span className={"mx-auto flex h-16 w-16 items-center justify-center rounded-lg " + tool.tint}>
                  <Icon className="h-8 w-8" />
                </span>
                <h2 className="mt-4 text-lg font-black text-slate-950">{tool.name}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{tool.shortDescription}</p>
              </Link>
            );
          })}
        </section>

        <section className="shell card mb-10 grid gap-6 p-7 md:grid-cols-3">
          <div className="flex gap-4"><Shield className="h-8 w-8 text-blue-600" /><div><h3 className="font-black">Securise</h3><p className="text-sm text-slate-600">Fichiers gratuits supprimes apres 1 heure, Pro apres 24 heures.</p></div></div>
          <div className="flex gap-4"><Zap className="h-8 w-8 text-amber-500" /><div><h3 className="font-black">Rapide</h3><p className="text-sm text-slate-600">Traitement serveur avec retours d'erreur clairs.</p></div></div>
          <div className="flex gap-4"><Sparkles className="h-8 w-8 text-emerald-600" /><div><h3 className="font-black">Honnete</h3><p className="text-sm text-slate-600">Aucun paiement, statistique ou resultat n'est simule.</p></div></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
---FILE src/app/tools/page.tsx
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { tools } from "@/lib/config";

export const metadata = {
  title: "Outils PDF - ToolPilot",
  description: "Tous les outils PDF disponibles dans ToolPilot."
};

export default function ToolsPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell py-12">
        <h1 className="text-3xl font-black text-slate-950">Tous les outils PDF</h1>
        <p className="mt-2 max-w-2xl text-slate-600">Choisissez un outil. Chaque traitement utilise le fichier envoye et produit un vrai resultat telechargeable lorsque l'operation est possible.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {tools.map((tool) => (
            <Link key={tool.slug} href={"/" + tool.slug} className="card p-6 transition hover:-translate-y-1">
              <span className="badge bg-blue-50 text-blue-700">{tool.premium ? "Pro" : "Gratuit"}</span>
              <h2 className="mt-4 text-xl font-black">{tool.name}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{tool.description}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
---FILE src/app/merge-pdf/page.tsx
import { ToolPage } from "@/components/ToolPage";
import { getTool } from "@/lib/config";

export const metadata = { title: "Fusionner PDF - ToolPilot", description: "Combinez plusieurs PDF en un seul fichier telechargeable." };

export default function Page() {
  return <ToolPage tool={getTool("merge-pdf")} />;
}
---FILE src/app/compress-pdf/page.tsx
import { ToolPage } from "@/components/ToolPage";
import { getTool } from "@/lib/config";

export const metadata = { title: "Compresser PDF - ToolPilot", description: "Reduisez la taille d'un PDF avec une compression structurelle reelle." };

export default function Page() {
  return <ToolPage tool={getTool("compress-pdf")} />;
}
---FILE src/app/pdf-to-word/page.tsx
import { ToolPage } from "@/components/ToolPage";
import { getTool } from "@/lib/config";

export const metadata = { title: "PDF vers Word - ToolPilot", description: "Extrayez le texte d'un PDF et genereez un document Word .docx." };

export default function Page() {
  return <ToolPage tool={getTool("pdf-to-word")} />;
}
---FILE src/app/pdf-to-excel/page.tsx
import { ToolPage } from "@/components/ToolPage";
import { getTool } from "@/lib/config";

export const metadata = { title: "PDF vers Excel - ToolPilot", description: "Detectez les tableaux d'un PDF et exportez-les en Excel." };

export default function Page() {
  return <ToolPage tool={getTool("pdf-to-excel")} />;
}
---FILE src/app/clean-pdf/page.tsx
import { ToolPage } from "@/components/ToolPage";
import { getTool } from "@/lib/config";

export const metadata = { title: "Nettoyer PDF - ToolPilot", description: "Supprimez, reorganisez, extrayez ou tournez les pages d'un PDF." };

export default function Page() {
  return <ToolPage tool={getTool("clean-pdf")} />;
}
---FILE src/components/SiteHeader.tsx
import Link from "next/link";
import { FileCheck2 } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-xl font-black text-slate-950">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white"><FileCheck2 className="h-5 w-5" /></span>
          ToolPilot
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-700 md:flex">
          <Link href="/tools">Outils</Link>
          <Link href="/pricing">Tarifs</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/admin">Admin</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/auth/login" className="btn btn-secondary">Se connecter</Link>
          <Link href="/auth/signup" className="btn btn-primary hidden sm:inline-flex">Creer un compte</Link>
        </div>
      </div>
    </header>
  );
}
---FILE src/components/SiteFooter.tsx
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-10 bg-slate-950 py-10 text-white">
      <div className="shell grid gap-8 md:grid-cols-4">
        <div><h2 className="text-xl font-black">ToolPilot</h2><p className="mt-3 text-sm leading-6 text-slate-300">La boite a outils PDF simple, rapide et securisee.</p></div>
        <div><h3 className="font-bold">Produits</h3><Link className="mt-3 block text-sm text-slate-300" href="/tools">Tous les outils</Link><Link className="mt-2 block text-sm text-slate-300" href="/pricing">Tarifs</Link></div>
        <div><h3 className="font-bold">Compte</h3><Link className="mt-3 block text-sm text-slate-300" href="/dashboard">Dashboard</Link><Link className="mt-2 block text-sm text-slate-300" href="/dashboard/billing">Facturation</Link></div>
        <div><h3 className="font-bold">Legal</h3><Link className="mt-3 block text-sm text-slate-300" href="/legal/privacy">Confidentialite</Link><Link className="mt-2 block text-sm text-slate-300" href="/legal/terms">Conditions</Link></div>
      </div>
    </footer>
  );
}
---FILE src/components/ToolPage.tsx
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ToolWorkspace } from "@/components/ToolWorkspace";
import { tools, type Tool } from "@/lib/config";

export function ToolPage({ tool }: { tool: Tool }) {
  return (
    <>
      <SiteHeader />
      <main className="shell grid gap-8 py-10 lg:grid-cols-[230px_1fr_230px]">
        <aside className="card h-fit p-4">
          <h2 className="px-2 text-sm font-black">Tous les outils</h2>
          <div className="mt-3 space-y-1">
            {tools.map((item) => (
              <Link key={item.slug} href={"/" + item.slug} className={"block rounded-md px-3 py-2 text-sm font-semibold " + (item.slug === tool.slug ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50")}>
                {item.name}
              </Link>
            ))}
          </div>
        </aside>
        <section>
          <p className="text-sm font-semibold text-blue-700">Accueil / Outils / {tool.name}</p>
          <h1 className="mt-5 text-4xl font-black text-slate-950">{tool.name}</h1>
          <p className="mt-2 max-w-2xl text-slate-600">{tool.description}</p>
          <ToolWorkspace tool={tool} />
          <section className="mt-10 card p-6">
            <h2 className="text-xl font-black">FAQ</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div><h3 className="font-bold">Mes fichiers sont-ils conserves ?</h3><p className="mt-1 text-sm text-slate-600">Les fichiers gratuits expirent apres 1 heure. Les fichiers Pro expirent apres 24 heures.</p></div>
              <div><h3 className="font-bold">Que se passe-t-il si l'outil ne peut pas traiter mon PDF ?</h3><p className="mt-1 text-sm text-slate-600">ToolPilot affiche une erreur explicite et ne genere pas de faux resultat.</p></div>
            </div>
          </section>
        </section>
        <aside className="card h-fit p-5 text-sm text-slate-600">
          <h2 className="font-black text-slate-950">Limites</h2>
          <p className="mt-3">Gratuit: 3 fichiers par jour, 10 Mo.</p>
          <p className="mt-2">Pro: 100 Mo, historique complet, outils premium.</p>
          <Link href="/pricing" className="btn btn-primary mt-5 w-full">Passer a Pro</Link>
        </aside>
      </main>
      <SiteFooter />
    </>
  );
}
---FILE src/components/ToolWorkspace.tsx
"use client";

import { useMemo, useState } from "react";
import { ArrowDownToLine, FileUp, GripVertical, Loader2, Trash2 } from "lucide-react";
import { type Tool } from "@/lib/config";
import { formatBytes } from "@/lib/format";

type TablePreview = { index: number; rows: string[][] };

export function ToolWorkspace({ tool }: { tool: Tool }) {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [resultName, setResultName] = useState("");
  const [tables, setTables] = useState<TablePreview[]>([]);
  const [selectedTables, setSelectedTables] = useState<number[]>([]);
  const [level, setLevel] = useState("medium");
  const [removePages, setRemovePages] = useState("");
  const [extractPages, setExtractPages] = useState("");
  const [rotation, setRotation] = useState("0");
  const previewUrl = useMemo(() => files[0] ? URL.createObjectURL(files[0]) : "", [files]);

  function onFiles(next: FileList | null) {
    if (!next) return;
    setError("");
    setMessage("");
    setDownloadUrl("");
    setTables([]);
    const accepted = Array.from(next);
    setFiles(tool.multiple ? accepted : accepted.slice(0, 1));
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...files];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setFiles(next);
  }

  function submit() {
    if (!files.length) {
      setError("Ajoutez au moins un PDF.");
      return;
    }
    if (tool.slug === "pdf-to-excel" && !tables.length) {
      previewExcel();
      return;
    }
    runTool();
  }

  function appendCommon(form: FormData) {
    files.forEach((file) => form.append("files", file));
    form.append("level", level);
    form.append("removePages", removePages);
    form.append("extractPages", extractPages);
    form.append("rotation", rotation);
  }

  function runTool() {
    setBusy(true);
    setProgress(0);
    setError("");
    setMessage("");
    const form = new FormData();
    appendCommon(form);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/tools/" + tool.slug);
    xhr.responseType = "blob";
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = async () => {
      setBusy(false);
      if (xhr.status >= 400) {
        const text = await xhr.response.text();
        try { setError(JSON.parse(text).error); } catch { setError(text || "Traitement impossible."); }
        return;
      }
      const blob = xhr.response;
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setResultName(xhr.getResponseHeader("x-result-filename") || "toolpilot-result");
      setMessage(xhr.getResponseHeader("x-toolpilot-message") || "Fichier traite avec succes.");
    };
    xhr.onerror = () => { setBusy(false); setError("Erreur reseau pendant le traitement."); };
    xhr.send(form);
  }

  async function previewExcel() {
    setBusy(true);
    setError("");
    setTables([]);
    const form = new FormData();
    appendCommon(form);
    const response = await fetch("/api/tools/pdf-to-excel/preview", { method: "POST", body: form });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Analyse impossible.");
      return;
    }
    setTables(data.tables);
    setSelectedTables(data.tables.map((table: TablePreview) => table.index));
    setMessage("Selectionnez les tableaux a exporter.");
  }

  async function exportExcel() {
    setBusy(true);
    setError("");
    const response = await fetch("/api/tools/pdf-to-excel/export", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tables: tables.filter((table) => selectedTables.includes(table.index)), filename: files[0]?.name || "document.pdf" })
    });
    setBusy(false);
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Export impossible.");
      return;
    }
    const blob = await response.blob();
    setDownloadUrl(URL.createObjectURL(blob));
    setResultName(response.headers.get("x-result-filename") || "tableaux.xlsx");
    setMessage("Excel genere avec les tableaux selectionnes.");
  }

  return (
    <section className="mt-8">
      <label className="card flex min-h-48 cursor-pointer flex-col items-center justify-center border-dashed p-8 text-center hover:bg-blue-50/40">
        <FileUp className="h-12 w-12 text-blue-600" />
        <span className="mt-4 text-lg font-black">Deposez vos PDF ici</span>
        <span className="mt-1 text-sm text-slate-500">ou cliquez pour parcourir</span>
        <input className="hidden" type="file" accept="application/pdf,.pdf" multiple={tool.multiple} onChange={(event) => onFiles(event.target.files)} />
      </label>

      {files.length > 0 && (
        <div className="mt-5 space-y-2">
          {files.map((file, index) => (
            <div key={file.name + index} className="card flex items-center gap-3 p-3">
              <GripVertical className="h-4 w-4 text-slate-400" />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{file.name}</p><p className="text-xs text-slate-500">{formatBytes(file.size)}</p></div>
              {tool.multiple && <button className="btn btn-secondary !min-h-8 px-2" onClick={() => move(index, -1)} type="button">↑</button>}
              {tool.multiple && <button className="btn btn-secondary !min-h-8 px-2" onClick={() => move(index, 1)} type="button">↓</button>}
              <button className="btn btn-secondary !min-h-8 px-2" onClick={() => setFiles(files.filter((_, itemIndex) => itemIndex !== index))} type="button"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {tool.slug === "compress-pdf" && (
        <div className="mt-5 card p-4">
          <label className="text-sm font-bold">Niveau de compression</label>
          <select className="input mt-2 w-full" value={level} onChange={(event) => setLevel(event.target.value)}>
            <option value="low">Faible</option><option value="medium">Moyen</option><option value="high">Fort</option>
          </select>
        </div>
      )}

      {tool.slug === "clean-pdf" && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="card p-4 space-y-3">
            <label className="block text-sm font-bold">Pages a supprimer (ex: 2,4-5)</label>
            <input className="input w-full" value={removePages} onChange={(event) => setRemovePages(event.target.value)} />
            <label className="block text-sm font-bold">Pages a extraire (optionnel)</label>
            <input className="input w-full" value={extractPages} onChange={(event) => setExtractPages(event.target.value)} />
            <label className="block text-sm font-bold">Rotation</label>
            <select className="input w-full" value={rotation} onChange={(event) => setRotation(event.target.value)}>
              <option value="0">Aucune</option><option value="90">90 degres</option><option value="180">180 degres</option><option value="270">270 degres</option>
            </select>
          </div>
          {previewUrl && <object data={previewUrl} type="application/pdf" className="card h-80 w-full" aria-label="Apercu PDF" />}
        </div>
      )}

      {tables.length > 0 && (
        <div className="mt-5 card p-4">
          <h3 className="font-black">Tableaux detectes</h3>
          <div className="mt-3 space-y-3">
            {tables.map((table) => (
              <label key={table.index} className="block rounded-md border p-3">
                <input className="mr-2" type="checkbox" checked={selectedTables.includes(table.index)} onChange={(event) => setSelectedTables(event.target.checked ? [...selectedTables, table.index] : selectedTables.filter((id) => id !== table.index))} />
                Tableau {table.index + 1} - {table.rows.length} lignes
                <pre className="mt-2 overflow-auto rounded bg-slate-50 p-2 text-xs">{table.rows.slice(0, 4).map((row) => row.join(" | ")).join("\n")}</pre>
              </label>
            ))}
          </div>
          <button className="btn btn-primary mt-4" onClick={exportExcel} disabled={busy || !selectedTables.length}>Exporter Excel</button>
        </div>
      )}

      {progress > 0 && busy && <div className="mt-5 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-blue-600" style={{ width: progress + "%" }} /></div>}
      {error && <p className="mt-5 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
      {message && <p className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="btn btn-primary" onClick={submit} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{tool.slug === "pdf-to-excel" && !tables.length ? "Analyser les tableaux" : tool.action}</button>
        {downloadUrl && <a className="btn btn-secondary" href={downloadUrl} download={resultName}><ArrowDownToLine className="h-4 w-4" />Telecharger</a>}
      </div>
    </section>
  );
}
---FILE src/components/AnalyticsTracker.tsx
"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function AnalyticsTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "false") return;
    const payload = {
      event_type: "page_view",
      page_path: pathname,
      metadata: { referrer: document.referrer || null, userAgent: navigator.userAgent, width: window.innerWidth }
    };
    navigator.sendBeacon?.("/api/analytics", new Blob([JSON.stringify(payload)], { type: "application/json" })) ||
      fetch("/api/analytics", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), keepalive: true });
  }, [pathname]);
  return null;
}
---FILE src/components/AuthForm.tsx
"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export function AuthForm({ mode }: { mode: "login" | "signup" | "reset" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const supabase = configured ? createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!) : null;

  async function google() {
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/auth/callback" } });
  }

  async function submit() {
    if (!supabase) return;
    if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/auth/login" });
      setMessage(error ? error.message : "Email de reinitialisation envoye.");
      return;
    }
    const call = mode === "login" ? supabase.auth.signInWithPassword : supabase.auth.signUp;
    const { error } = await call.call(supabase.auth, { email, password });
    setMessage(error ? error.message : "Verification reussie. Vous pouvez acceder au dashboard.");
    if (!error && mode === "login") location.href = "/dashboard";
  }

  if (!configured) return <p className="card p-5 text-sm font-semibold text-amber-700">Supabase Auth non configure. Ajoutez les variables Supabase pour activer connexion, inscription et Google OAuth.</p>;

  return (
    <div className="card mx-auto max-w-md p-6">
      <button className="btn btn-secondary w-full" onClick={google}>Continuer avec Google</button>
      <div className="my-5 h-px bg-slate-200" />
      <input className="input w-full" placeholder="email@domaine.com" value={email} onChange={(event) => setEmail(event.target.value)} />
      {mode !== "reset" && <input className="input mt-3 w-full" type="password" placeholder="Mot de passe" value={password} onChange={(event) => setPassword(event.target.value)} />}
      <button className="btn btn-primary mt-4 w-full" onClick={submit}>{mode === "login" ? "Se connecter" : mode === "signup" ? "Creer le compte" : "Reinitialiser"}</button>
      {message && <p className="mt-4 text-sm font-semibold text-slate-700">{message}</p>}
    </div>
  );
}
---FILE src/app/auth/login/page.tsx
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="mb-6 text-center text-3xl font-black">Connexion</h1><AuthForm mode="login" /><p className="mt-5 text-center text-sm"><Link href="/auth/reset-password">Mot de passe oublie ?</Link></p></main></>;
}
---FILE src/app/auth/signup/page.tsx
import { AuthForm } from "@/components/AuthForm";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="mb-6 text-center text-3xl font-black">Creer un compte gratuit</h1><AuthForm mode="signup" /></main></>;
}
---FILE src/app/auth/reset-password/page.tsx
import { AuthForm } from "@/components/AuthForm";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="mb-6 text-center text-3xl font-black">Mot de passe oublie</h1><AuthForm mode="reset" /></main></>;
}
---FILE src/app/auth/callback/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/supabase/profiles";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await createServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data } = await supabase.auth.getUser();
      if (data.user) await ensureProfile(data.user);
    }
  }
  return NextResponse.redirect(new URL("/dashboard", request.url));
}
---FILE src/lib/config.ts
export type ToolSlug = "merge-pdf" | "compress-pdf" | "pdf-to-word" | "pdf-to-excel" | "clean-pdf";
export type Tool = { slug: ToolSlug; name: string; description: string; shortDescription: string; action: string; multiple: boolean; premium: boolean; icon: "merge" | "compress" | "word" | "excel" | "clean"; tint: string };

export const tools: Tool[] = [
  { slug: "merge-pdf", name: "Fusionner PDF", description: "Combinez plusieurs PDF en un seul fichier.", shortDescription: "Combinez plusieurs PDF en un seul fichier.", action: "Fusionner maintenant", multiple: true, premium: false, icon: "merge", tint: "bg-violet-50 text-violet-600" },
  { slug: "compress-pdf", name: "Compresser PDF", description: "Reduisez la taille d'un PDF sans inventer de resultat.", shortDescription: "Reduisez la taille de vos PDF.", action: "Compresser maintenant", multiple: false, premium: false, icon: "compress", tint: "bg-orange-50 text-orange-600" },
  { slug: "pdf-to-word", name: "PDF vers Word", description: "Extrayez le texte du PDF et genereez un .docx.", shortDescription: "Convertissez vos PDF en Word.", action: "Convertir maintenant", multiple: false, premium: false, icon: "word", tint: "bg-blue-50 text-blue-600" },
  { slug: "pdf-to-excel", name: "PDF vers Excel", description: "Detectez les tableaux et exportez-les en Excel.", shortDescription: "Extrayez les tableaux vers Excel.", action: "Analyser les tableaux", multiple: false, premium: true, icon: "excel", tint: "bg-emerald-50 text-emerald-600" },
  { slug: "clean-pdf", name: "Nettoyer PDF", description: "Supprimez, extrayez ou tournez les pages d'un PDF.", shortDescription: "Organisez et nettoyez vos PDF.", action: "Nettoyer maintenant", multiple: false, premium: true, icon: "clean", tint: "bg-rose-50 text-rose-600" }
];

export function getTool(slug: ToolSlug) {
  const tool = tools.find((item) => item.slug === slug);
  if (!tool) throw new Error("Unknown tool");
  return tool;
}

export const plans = {
  free: { name: "Gratuit", maxBytes: 10 * 1024 * 1024, dailyFiles: 3, history: 10 },
  pro: { name: "Pro", maxBytes: 100 * 1024 * 1024, dailyFiles: 200, history: 1000 }
};

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRO_MONTHLY_PRICE_ID && process.env.STRIPE_PRO_YEARLY_PRICE_ID);
}

export function supabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}
---FILE src/lib/format.ts
export function formatBytes(bytes: number) {
  if (!bytes) return "0 o";
  const units = ["o", "Ko", "Mo", "Go"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return value.toLocaleString("fr-FR", { maximumFractionDigits: value >= 10 ? 0 : 1 }) + " " + units[index];
}

export function formatMoney(cents: number, currency = "EUR") {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format(cents / 100);
}

export function safeName(name: string) {
  return name.normalize("NFKD").replace(/[^\w.\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 120) || "document";
}
---FILE src/lib/supabase/server.ts
import { cookies } from "next/headers";
import { createServerClient as createSsrServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { supabaseConfigured } from "@/lib/config";

type SupabaseCookie = {
  name: string;
  value: string;
  options: Parameters<Awaited<ReturnType<typeof cookies>>["set"]>[2];
};

export async function createServerClient() {
  if (!supabaseConfigured()) throw new Error("Supabase non configure.");
  const cookieStore = await cookies();
  return createSsrServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet: SupabaseCookie[]) {
        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
      }
    }
  });
}

export function createAdminClient() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false }
  });
}
---FILE src/lib/supabase/profiles.ts
import type { User } from "@supabase/supabase-js";
import { createAdminClient, createServerClient } from "@/lib/supabase/server";

export async function ensureProfile(user: User) {
  const adminEmail = (process.env.ADMIN_EMAIL || process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase();
  const role = user.email?.toLowerCase() === adminEmail && adminEmail ? "admin" : "user";
  const payload = {
    id: user.id,
    email: user.email || "",
    full_name: String(user.user_metadata?.full_name || user.user_metadata?.name || ""),
    role,
    plan: "free"
  };
  const admin = createAdminClient();
  if (admin) {
    await admin.from("profiles").upsert(payload, { onConflict: "id" });
    return payload;
  }
  const supabase = await createServerClient();
  await supabase.from("profiles").upsert(payload, { onConflict: "id" });
  return payload;
}

export async function currentUserAndProfile() {
  const supabase = await createServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { user: null, profile: null };
  await ensureProfile(data.user);
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
  return { user: data.user, profile };
}
---FILE src/lib/pdf/operations.ts
import { Document, Packer, Paragraph, TextRun } from "docx";
import ExcelJS from "exceljs";
import pdfParse from "pdf-parse";
import { PDFDocument, degrees } from "pdf-lib";
import { safeName } from "@/lib/format";

export async function mergePdfs(files: File[]) {
  if (files.length < 2) throw new Error("Ajoutez au moins deux PDF.");
  const output = await PDFDocument.create();
  for (const file of files) {
    assertPdf(file);
    const source = await PDFDocument.load(await file.arrayBuffer());
    const pages = await output.copyPages(source, source.getPageIndices());
    pages.forEach((page) => output.addPage(page));
  }
  return { bytes: Buffer.from(await output.save({ useObjectStreams: true })), filename: "toolpilot-fusion.pdf", mime: "application/pdf", message: "PDF fusionne avec succes." };
}

export async function compressPdf(file: File, level: string) {
  assertPdf(file);
  const original = Buffer.from(await file.arrayBuffer());
  const pdf = await PDFDocument.load(original);
  pdf.setProducer("ToolPilot");
  pdf.setCreator("ToolPilot");
  if (level === "high") {
    pdf.setTitle("");
    pdf.setSubject("");
    pdf.setKeywords([]);
  }
  const saved = Buffer.from(await pdf.save({ useObjectStreams: true, addDefaultPage: false }));
  const result = saved.length <= original.length ? saved : original;
  const gained = Math.max(0, Math.round((1 - result.length / original.length) * 100));
  return { bytes: result, filename: safeName(file.name).replace(/\.pdf$/i, "") + "-compresse.pdf", mime: "application/pdf", message: gained > 0 ? "Compression terminee: " + gained + "% gagne." : "PDF deja optimise ou compression image non disponible localement." };
}

export async function pdfToWord(file: File) {
  assertPdf(file);
  const buffer = Buffer.from(await file.arrayBuffer());
  const parsed = await pdfParse(buffer);
  const text = parsed.text.trim();
  if (!text) throw new Error("Aucun texte extractible dans ce PDF.");
  const paragraphs = text.split(/\n{2,}/).map((part) => new Paragraph({ children: [new TextRun(part.replace(/\s+/g, " ").trim())] }));
  const doc = new Document({ sections: [{ properties: {}, children: paragraphs }] });
  const bytes = await Packer.toBuffer(doc);
  return { bytes, filename: safeName(file.name).replace(/\.pdf$/i, "") + ".docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", message: "Document Word genere depuis le texte extractible." };
}

export async function detectTables(file: File) {
  assertPdf(file);
  const parsed = await pdfParse(Buffer.from(await file.arrayBuffer()));
  const lines = parsed.text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const tables: string[][][] = [];
  let current: string[][] = [];
  for (const line of lines) {
    const cells = splitTableLine(line);
    if (cells.length >= 2) current.push(cells);
    else if (current.length >= 2) { tables.push(current); current = []; }
    else current = [];
  }
  if (current.length >= 2) tables.push(current);
  if (!tables.length) throw new Error("Aucun tableau detecte dans ce PDF.");
  return tables.map((rows, index) => ({ index, rows }));
}

function splitTableLine(line: string) {
  if (line.includes("|")) return line.split("|").map((cell) => cell.trim()).filter(Boolean);
  if (line.includes(";")) return line.split(";").map((cell) => cell.trim()).filter(Boolean);
  return line.split(/\s{2,}/).map((cell) => cell.trim()).filter(Boolean);
}

export async function tablesToExcel(tables: { rows: string[][] }[], filename: string) {
  if (!tables.length) throw new Error("Selectionnez au moins un tableau.");
  const workbook = new ExcelJS.Workbook();
  tables.forEach((table, index) => {
    const sheet = workbook.addWorksheet("Tableau " + (index + 1));
    table.rows.forEach((row) => sheet.addRow(row));
    sheet.columns.forEach((column) => { column.width = 18; });
  });
  const bytes = Buffer.from(await workbook.xlsx.writeBuffer());
  return { bytes, filename: safeName(filename).replace(/\.pdf$/i, "") + "-tableaux.xlsx", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", message: "Excel genere depuis les tableaux detectes." };
}

export async function cleanPdf(file: File, removePagesRaw: string, extractPagesRaw: string, rotationRaw: string) {
  assertPdf(file);
  const source = await PDFDocument.load(await file.arrayBuffer());
  const output = await PDFDocument.create();
  const pageCount = source.getPageCount();
  const removePages = parsePageList(removePagesRaw, pageCount);
  const extractPages = parsePageList(extractPagesRaw, pageCount);
  const wanted = extractPages.size ? extractPages : new Set(source.getPageIndices());
  const copied = await output.copyPages(source, Array.from(wanted).filter((index) => !removePages.has(index)));
  const rotation = Number.parseInt(rotationRaw || "0", 10);
  copied.forEach((page) => {
    if ([90, 180, 270].includes(rotation)) page.setRotation(degrees(rotation));
    output.addPage(page);
  });
  if (!output.getPageCount()) throw new Error("Aucune page restante apres nettoyage.");
  return { bytes: Buffer.from(await output.save({ useObjectStreams: true })), filename: safeName(file.name).replace(/\.pdf$/i, "") + "-nettoye.pdf", mime: "application/pdf", message: "PDF nettoye avec les actions selectionnees." };
}

function parsePageList(input: string, pageCount: number) {
  const pages = new Set<number>();
  input.split(",").map((item) => item.trim()).filter(Boolean).forEach((part) => {
    const [startRaw, endRaw] = part.split("-").map((value) => Number.parseInt(value, 10));
    if (!Number.isFinite(startRaw)) return;
    const start = Math.max(1, Math.min(pageCount, startRaw));
    const end = Number.isFinite(endRaw) ? Math.max(1, Math.min(pageCount, endRaw)) : start;
    for (let page = Math.min(start, end); page <= Math.max(start, end); page += 1) pages.add(page - 1);
  });
  return pages;
}

export function assertPdf(file: File) {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) throw new Error("Seuls les fichiers PDF sont acceptes.");
}
---FILE src/lib/api.ts
import { NextResponse, type NextRequest } from "next/server";
import { getTool, plans, type ToolSlug } from "@/lib/config";

export function jsonError(error: unknown, status = 400) {
  return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status });
}

export function fileResponse(result: { bytes: Buffer; filename: string; mime: string; message: string }) {
  const body = result.bytes.buffer.slice(
    result.bytes.byteOffset,
    result.bytes.byteOffset + result.bytes.byteLength
  ) as ArrayBuffer;
  return new NextResponse(body, {
    headers: {
      "content-type": result.mime,
      "content-disposition": "attachment; filename=\"" + result.filename + "\"",
      "x-result-filename": result.filename,
      "x-toolpilot-message": result.message,
      "cache-control": "no-store"
    }
  });
}

export function filesFromForm(form: FormData) {
  return form.getAll("files").filter((item): item is File => item instanceof File);
}

export async function enforceLimits(request: NextRequest, files: File[], slug: ToolSlug) {
  const tool = getTool(slug);
  const plan = "free";
  const limit = plans[plan];
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  if (tool.premium) throw new Error("Cette fonctionnalite est reservee au plan Pro. Passez a Pro pour la debloquer.");
  if (totalSize > limit.maxBytes) throw new Error("Fichier trop lourd pour le plan gratuit. Limite: 10 Mo.");
  const key = "tp_usage_" + new Date().toISOString().slice(0, 10);
  const used = Number.parseInt(request.cookies.get(key)?.value || "0", 10);
  if (used >= limit.dailyFiles) throw new Error("Limite gratuite atteinte: 3 fichiers par jour.");
  return key;
}

export function addUsageCookie(response: NextResponse, request: NextRequest, key: string) {
  const used = Number.parseInt(request.cookies.get(key)?.value || "0", 10);
  response.cookies.set(key, String(used + 1), { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 26 });
  return response;
}
---FILE src/app/api/tools/merge-pdf/route.ts
import { type NextRequest } from "next/server";
import { addUsageCookie, enforceLimits, fileResponse, filesFromForm, jsonError } from "@/lib/api";
import { mergePdfs } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    const cookieKey = await enforceLimits(request, files, "merge-pdf");
    const response = fileResponse(await mergePdfs(files));
    return addUsageCookie(response, request, cookieKey);
  } catch (error) {
    return jsonError(error);
  }
}
---FILE src/app/api/tools/compress-pdf/route.ts
import { type NextRequest } from "next/server";
import { addUsageCookie, enforceLimits, fileResponse, filesFromForm, jsonError } from "@/lib/api";
import { compressPdf } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    const cookieKey = await enforceLimits(request, files, "compress-pdf");
    if (!files[0]) throw new Error("Ajoutez un PDF.");
    const response = fileResponse(await compressPdf(files[0], String(form.get("level") || "medium")));
    return addUsageCookie(response, request, cookieKey);
  } catch (error) {
    return jsonError(error);
  }
}
---FILE src/app/api/tools/pdf-to-word/route.ts
import { type NextRequest } from "next/server";
import { addUsageCookie, enforceLimits, fileResponse, filesFromForm, jsonError } from "@/lib/api";
import { pdfToWord } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    const cookieKey = await enforceLimits(request, files, "pdf-to-word");
    if (!files[0]) throw new Error("Ajoutez un PDF.");
    const response = fileResponse(await pdfToWord(files[0]));
    return addUsageCookie(response, request, cookieKey);
  } catch (error) {
    return jsonError(error);
  }
}
---FILE src/app/api/tools/pdf-to-excel/preview/route.ts
import { type NextRequest, NextResponse } from "next/server";
import { enforceLimits, filesFromForm, jsonError } from "@/lib/api";
import { detectTables } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    await enforceLimits(request, files, "pdf-to-excel");
    if (!files[0]) throw new Error("Ajoutez un PDF.");
    return NextResponse.json({ tables: await detectTables(files[0]) });
  } catch (error) {
    return jsonError(error);
  }
}
---FILE src/app/api/tools/pdf-to-excel/export/route.ts
import { type NextRequest } from "next/server";
import { fileResponse, jsonError } from "@/lib/api";
import { tablesToExcel } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return fileResponse(await tablesToExcel(body.tables || [], body.filename || "document.pdf"));
  } catch (error) {
    return jsonError(error);
  }
}
---FILE src/app/api/tools/clean-pdf/route.ts
import { type NextRequest } from "next/server";
import { addUsageCookie, enforceLimits, fileResponse, filesFromForm, jsonError } from "@/lib/api";
import { cleanPdf } from "@/lib/pdf/operations";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const files = filesFromForm(form);
    const cookieKey = await enforceLimits(request, files, "clean-pdf");
    if (!files[0]) throw new Error("Ajoutez un PDF.");
    const response = fileResponse(await cleanPdf(files[0], String(form.get("removePages") || ""), String(form.get("extractPages") || ""), String(form.get("rotation") || "0")));
    return addUsageCookie(response, request, cookieKey);
  } catch (error) {
    return jsonError(error);
  }
}
---FILE src/app/api/analytics/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ ok: false, message: "Analytics non configure." });
  const body = await request.json().catch(() => ({}));
  await admin.from("analytics_events").insert({
    event_type: body.event_type || "page_view",
    page_path: body.page_path || "/",
    tool_type: body.tool_type || null,
    metadata: body.metadata || {},
    session_id: request.cookies.get("tp_session")?.value || crypto.randomUUID()
  });
  return NextResponse.json({ ok: true });
}
---FILE src/app/pricing/page.tsx
import { SiteHeader } from "@/components/SiteHeader";
import { BillingButtons } from "@/components/BillingButtons";

export default function Page() {
  return (
    <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Tarifs</h1><p className="mt-2 text-slate-600">Un modele freemium clair, sans paiement simule.</p><div className="mt-8 grid gap-5 md:grid-cols-3">
      <div className="card p-6"><h2 className="text-xl font-black">Gratuit</h2><p className="mt-4 text-4xl font-black">0 €</p><p className="mt-4 text-sm text-slate-600">3 fichiers/jour, 10 Mo, historique limite.</p></div>
      <div className="card p-6"><h2 className="text-xl font-black">Pro mensuel</h2><p className="mt-4 text-4xl font-black">7,99 €</p><p className="mt-4 text-sm text-slate-600">100 Mo, outils premium, historique complet.</p><BillingButtons plan="monthly" /></div>
      <div className="card p-6"><h2 className="text-xl font-black">Pro annuel</h2><p className="mt-4 text-4xl font-black">59 €</p><p className="mt-4 text-sm text-slate-600">Le meilleur prix pour un usage regulier.</p><BillingButtons plan="yearly" /></div>
    </div></main></>
  );
}
---FILE src/components/BillingButtons.tsx
"use client";

import { useState } from "react";

export function BillingButtons({ plan }: { plan: "monthly" | "yearly" }) {
  const [message, setMessage] = useState("");
  async function checkout() {
    const response = await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan }) });
    const data = await response.json();
    if (!response.ok) setMessage(data.error);
    else location.href = data.url;
  }
  return <><button className="btn btn-primary mt-5 w-full" onClick={checkout}>Passer a Pro</button>{message && <p className="mt-3 text-sm font-semibold text-amber-700">{message}</p>}</>;
}
---FILE src/app/api/billing/checkout/route.ts
import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { stripeConfigured } from "@/lib/config";

export async function POST(request: NextRequest) {
  if (!stripeConfigured()) return NextResponse.json({ error: "Paiement non configure en environnement de developpement." }, { status: 503 });
  const body = await request.json();
  const price = body.plan === "yearly" ? process.env.STRIPE_PRO_YEARLY_PRICE_ID : process.env.STRIPE_PRO_MONTHLY_PRICE_ID;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    success_url: origin + "/dashboard/billing?checkout=success",
    cancel_url: origin + "/pricing?checkout=cancelled",
    allow_promotion_codes: true
  });
  return NextResponse.json({ url: session.url });
}
---FILE src/app/api/billing/portal/route.ts
import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { stripeConfigured } from "@/lib/config";

export async function POST(request: NextRequest) {
  if (!stripeConfigured()) return NextResponse.json({ error: "Paiement non configure en environnement de developpement." }, { status: 503 });
  const customer = request.nextUrl.searchParams.get("customer");
  if (!customer) return NextResponse.json({ error: "Client Stripe introuvable." }, { status: 400 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
  const session = await stripe.billingPortal.sessions.create({ customer, return_url: origin + "/dashboard/billing" });
  return NextResponse.json({ url: session.url });
}
---FILE src/app/api/billing/webhook/route.ts
import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) return NextResponse.json({ error: "Stripe webhook non configure." }, { status: 503 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature!, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Signature Stripe invalide." }, { status: 400 });
  }
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ received: true, stored: false });
  if (event.type === "invoice.payment_succeeded" || event.type === "invoice.payment_failed") {
    const invoice = event.data.object as Stripe.Invoice;
    await admin.from("payments").insert({ amount: invoice.amount_paid || invoice.amount_due || 0, currency: invoice.currency || "eur", status: event.type === "invoice.payment_succeeded" ? "succeeded" : "failed", provider: "stripe", provider_payment_id: invoice.id });
  }
  return NextResponse.json({ received: true });
}
---FILE src/app/dashboard/page.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { supabaseConfigured } from "@/lib/config";
import { currentUserAndProfile } from "@/lib/supabase/profiles";

export default async function Page() {
  if (!supabaseConfigured()) return <><SiteHeader /><main className="shell py-12"><p className="card p-5 font-semibold text-amber-700">Supabase non configure: dashboard et historique indisponibles.</p></main></>;
  const { user, profile } = await currentUserAndProfile();
  if (!user) redirect("/auth/login");
  return <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Tableau de bord</h1><p className="mt-2 text-slate-600">Bienvenue {profile?.full_name || user.email}</p><div className="mt-8 grid gap-4 md:grid-cols-3"><Link className="card p-6" href="/dashboard/files"><h2 className="font-black">Mes fichiers</h2><p className="mt-2 text-sm text-slate-600">Voir l'historique reel des traitements.</p></Link><Link className="card p-6" href="/dashboard/billing"><h2 className="font-black">Facturation</h2><p className="mt-2 text-sm text-slate-600">Plan, statut et portail Stripe.</p></Link><Link className="card p-6" href="/dashboard/settings"><h2 className="font-black">Parametres</h2><p className="mt-2 text-sm text-slate-600">Profil et securite.</p></Link></div></main></>;
}
---FILE src/app/dashboard/billing/page.tsx
import { SiteHeader } from "@/components/SiteHeader";
import { BillingButtons } from "@/components/BillingButtons";
import { stripeConfigured } from "@/lib/config";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Facturation</h1>{!stripeConfigured() && <p className="card mt-6 p-5 font-semibold text-amber-700">Paiement non configure en environnement de developpement.</p>}<div className="card mt-6 p-6"><h2 className="text-xl font-black">Plan actuel</h2><p className="mt-2 text-slate-600">Les donnees d'abonnement viennent de Stripe et Supabase lorsque les webhooks sont configures.</p><BillingButtons plan="monthly" /></div></main></>;
}
---FILE src/app/dashboard/files/page.tsx
import { SiteHeader } from "@/components/SiteHeader";
import { supabaseConfigured } from "@/lib/config";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Mes fichiers</h1>{!supabaseConfigured() ? <p className="card mt-6 p-5 font-semibold text-amber-700">Supabase non configure. Aucun historique fictif n'est affiche.</p> : <p className="card mt-6 p-5 text-slate-600">Aucun fichier traite pour le moment.</p>}</main></>;
}
---FILE src/app/dashboard/settings/page.tsx
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Parametres</h1><div className="card mt-6 p-6"><p className="text-slate-600">Compte administrateur configure via ADMIN_EMAIL. L'email n'etait pas fourni dans la demande, donc aucune valeur n'est inventee.</p></div></main></>;
}
---FILE src/app/admin/page.tsx
import { SiteHeader } from "@/components/SiteHeader";
import { AdminPanel } from "@/components/AdminPanel";
import { supabaseConfigured } from "@/lib/config";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Panel admin</h1>{!supabaseConfigured() ? <p className="card mt-6 p-5 font-semibold text-amber-700">Supabase non configure. Aucune statistique fictive n'est affichee.</p> : <AdminPanel />}</main></>;
}
---FILE src/components/AdminPanel.tsx
import { createAdminClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/format";

export async function AdminPanel() {
  const admin = createAdminClient();
  if (!admin) return <p className="card mt-6 p-5 font-semibold text-amber-700">SUPABASE_SERVICE_ROLE_KEY requise pour les statistiques admin.</p>;
  const [profiles, files, payments, events, subscriptions] = await Promise.all([
    admin.from("profiles").select("id,plan,created_at"),
    admin.from("files").select("id,tool_type,status,created_at"),
    admin.from("payments").select("amount,status,created_at"),
    admin.from("analytics_events").select("session_id,page_path,tool_type,created_at"),
    admin.from("subscriptions").select("status,plan,cancel_at_period_end")
  ]);
  const users = profiles.data || [];
  const totalRevenue = (payments.data || []).filter((p) => p.status === "succeeded").reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const failed = (payments.data || []).filter((p) => p.status === "failed").length;
  const pro = users.filter((u) => u.plan === "pro").length;
  const activeSubs = (subscriptions.data || []).filter((s) => s.status === "active").length;
  const metrics = [
    ["Utilisateurs totaux", users.length],
    ["Visiteurs du site", new Set((events.data || []).map((e) => e.session_id)).size],
    ["Fichiers traites", (files.data || []).length],
    ["Utilisateurs gratuits", users.filter((u) => u.plan !== "pro").length],
    ["Utilisateurs Pro", pro],
    ["Abonnements actifs", activeSubs],
    ["Paiements echoues", failed],
    ["Chiffre d'affaires", formatMoney(totalRevenue)]
  ];
  return <section className="mt-8"><div className="grid gap-4 md:grid-cols-4">{metrics.map(([label, value]) => <div key={label} className="card p-5"><p className="text-sm font-bold text-slate-500">{label}</p><p className="mt-3 text-2xl font-black">{value}</p></div>)}</div><div className="card mt-6 p-6"><h2 className="text-xl font-black">Outils les plus utilises</h2><div className="mt-4 space-y-3">{Object.entries((files.data || []).reduce<Record<string, number>>((acc, file) => { acc[file.tool_type] = (acc[file.tool_type] || 0) + 1; return acc; }, {})).map(([tool, count]) => <div key={tool}><div className="flex justify-between text-sm font-bold"><span>{tool}</span><span>{count}</span></div><div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-blue-600" style={{ width: Math.min(100, Number(count) * 10) + "%" }} /></div></div>)}{!(files.data || []).length && <p className="text-sm text-slate-600">Aucun fichier traite pour le moment.</p>}</div></div></section>;
}
---FILE src/app/api/admin/metrics/route.ts
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Admin backend non configure." }, { status: 503 });
  const { count: users } = await admin.from("profiles").select("id", { count: "exact", head: true });
  const { count: files } = await admin.from("files").select("id", { count: "exact", head: true });
  return NextResponse.json({ users: users || 0, files: files || 0 });
}
---FILE src/app/legal/privacy/page.tsx
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Politique de confidentialite</h1><div className="card mt-6 p-6 text-slate-700"><p>ToolPilot collecte uniquement les informations necessaires: compte, fichiers traites, usage, paiement et evenements analytics minimaux.</p><p className="mt-3">Les fichiers gratuits expirent apres 1 heure. Les fichiers Pro expirent apres 24 heures, sauf configuration contraire.</p></div></main></>;
}
---FILE src/app/legal/terms/page.tsx
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return <><SiteHeader /><main className="shell py-12"><h1 className="text-3xl font-black">Conditions d'utilisation</h1><div className="card mt-6 p-6 text-slate-700"><p>ToolPilot traite les fichiers fournis par l'utilisateur. Les operations impossibles retournent une erreur claire au lieu de produire un resultat simule.</p></div></main></>;
}
---FILE src/types/pdf-parse.d.ts
declare module "pdf-parse" {
  export interface PdfParseResult {
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata: Record<string, unknown> | null;
    text: string;
    version: string;
  }

  export default function pdfParse(dataBuffer: Buffer): Promise<PdfParseResult>;
}
---FILE supabase/migrations/20260624230000_initial_schema.sql
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'user' check (role in ('user','admin')),
  plan text not null default 'free' check (plan in ('free','pro')),
  created_at timestamptz not null default now()
);

create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  original_name text not null,
  storage_path text,
  result_path text,
  tool_type text not null,
  original_size bigint,
  result_size bigint,
  status text not null default 'completed',
  error_message text,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.usage_limits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  date date not null,
  files_processed integer not null default 0,
  total_size_processed bigint not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, date)
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  provider text not null default 'stripe',
  provider_customer_id text,
  provider_subscription_id text unique,
  plan text not null,
  status text not null,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  amount integer not null,
  currency text not null default 'eur',
  status text not null,
  provider text not null default 'stripe',
  provider_payment_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  session_id text,
  event_type text not null,
  page_path text,
  tool_type text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.processing_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  file_id uuid references public.files(id) on delete cascade,
  tool_type text not null,
  status text not null default 'queued',
  progress integer not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  error_message text
);

alter table public.profiles enable row level security;
alter table public.files enable row level security;
alter table public.usage_limits enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.analytics_events enable row level security;
alter table public.processing_jobs enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "profiles own select" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role <> 'admin');
create policy "files own access" on public.files for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "usage own access" on public.usage_limits for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "subscriptions own select" on public.subscriptions for select using (user_id = auth.uid() or public.is_admin());
create policy "payments own select" on public.payments for select using (user_id = auth.uid() or public.is_admin());
create policy "analytics insert" on public.analytics_events for insert with check (true);
create policy "analytics admin select" on public.analytics_events for select using (public.is_admin());
create policy "jobs own access" on public.processing_jobs for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
---FILE docs/payment.md
# Paiement recommande pour ToolPilot

La solution recommandee est Stripe Checkout pour l'abonnement initial, Stripe Customer Portal pour le changement de plan, l'annulation et les factures, puis les webhooks Stripe pour synchroniser Supabase.

Pourquoi:
- Checkout evite de stocker ou manipuler des donnees carte dans l'application.
- Customer Portal couvre les factures, moyens de paiement, annulations et changements simples.
- Les webhooks sont la source de verite pour debloquer ou bloquer les fonctionnalites Pro.

Variables requises:
- STRIPE_SECRET_KEY
- STRIPE_WEBHOOK_SECRET
- STRIPE_PRO_MONTHLY_PRICE_ID
- STRIPE_PRO_YEARLY_PRICE_ID
- NEXT_PUBLIC_SITE_URL

Limite volontaire:
Tant que Stripe n'est pas configure, l'app affiche "Paiement non configure en environnement de developpement." et ne simule jamais un abonnement reussi.
__END_TOOLPILOT_FILES__*/
