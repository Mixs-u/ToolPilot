"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  BarChart3,
  CheckCircle2,
  Crown,
  FileCheck2,
  FileUp,
  GripVertical,
  Loader2,
  Sparkles,
  Trash2,
  X
} from "lucide-react";
import { plans, type Tool } from "@/lib/config";
import { formatBytes } from "@/lib/format";
import { storeHistoryItem } from "@/components/LocalFileHistory";
import { UsageCounter } from "@/components/UsageCounter";

type TablePreview = { index: number; rows: string[][] };
type UpgradePrompt = { title: string; body: string; bullets: string[] };
type UsageInfo = { plan: "free" | "pro"; used: number; limit: number; remaining: number; maxBytes: number; maxBytesLabel: string };
type ResultState = {
  inputBytes: number;
  outputBytes: number;
  fileName: string;
  resultName: string;
  downloadUrl: string;
  message: string;
  completedAt: string;
};

const proBullets = [
  "PDF jusqu'à 100 Mo",
  "Historique complet",
  "Outils premium",
  "Priorité de traitement"
];

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "local-" + Date.now();
}

function trackToolEvent(eventType: string, toolSlug: string, metadata: Record<string, unknown> = {}) {
  if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "false") return;
  const payload = { event_type: eventType, page_path: window.location.pathname, tool_type: toolSlug, metadata };
  const body = JSON.stringify(payload);
  navigator.sendBeacon?.("/api/analytics", new Blob([body], { type: "application/json" })) ||
    fetch("/api/analytics", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true });
}

export function ToolWorkspace({ tool }: { tool: Tool }) {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [resultName, setResultName] = useState("");
  const [result, setResult] = useState<ResultState | null>(null);
  const [upgrade, setUpgrade] = useState<UpgradePrompt | null>(null);
  const [tables, setTables] = useState<TablePreview[]>([]);
  const [selectedTables, setSelectedTables] = useState<number[]>([]);
  const [level, setLevel] = useState("medium");
  const [removePages, setRemovePages] = useState("");
  const [extractPages, setExtractPages] = useState("");
  const [rotation, setRotation] = useState("0");
  const [usageInfo, setUsageInfo] = useState<UsageInfo | null>(null);

  const totalBytes = useMemo(() => files.reduce((sum, file) => sum + file.size, 0), [files]);
  const previewUrl = useMemo(() => files[0] ? URL.createObjectURL(files[0]) : "", [files]);
  const activePlan = usageInfo?.plan === "pro" ? plans.pro : plans.free;
  const activePlanName = usageInfo?.plan === "pro" ? "Pro" : "gratuit";
  const isOverPlanSize = totalBytes > activePlan.maxBytes;

  useEffect(() => {
    currentUsage().then((usage) => {
      if (usage) setUsageInfo(usage);
    });
  }, []);

  function showUpgrade(title: string, body: string, bullets = proBullets) {
    setUpgrade({ title, body, bullets });
  }

  function onFiles(next: FileList | null) {
    if (!next) return;
    setError("");
    setMessage("");
    setDownloadUrl("");
    setResultName("");
    setResult(null);
    setTables([]);

    const accepted = Array.from(next);
    const selected = tool.multiple ? accepted : accepted.slice(0, 1);
    setFiles(selected);

    const selectedBytes = selected.reduce((sum, file) => sum + file.size, 0);
    trackToolEvent("upload_started", tool.slug, { fileCount: selected.length, totalBytes: selectedBytes });
    const planLimit = usageInfo?.maxBytes || plans.free.maxBytes;
    if (selectedBytes > planLimit) {
      showUpgrade(
        "Fichier trop lourd pour ce plan",
        "Le plan gratuit accepte les PDF jusqu'à 10 Mo. Passez au Pro pour traiter des fichiers jusqu'à 100 Mo."
      );
    }
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...files];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setFiles(next);
  }

  async function currentUsage() {
    try {
      const response = await fetch("/api/usage", { cache: "no-store" });
      if (!response.ok) return null;
      return await response.json() as UsageInfo;
    } catch {
      return null;
    }
  }

  async function submit() {
    if (!files.length) {
      setError("Ajoutez au moins un PDF.");
      return;
    }

    const usage = await currentUsage();
    if (usage) setUsageInfo(usage);
    const plan = usage?.plan || usageInfo?.plan || "free";
    const maxBytes = usage?.maxBytes || activePlan.maxBytes;

    if (tool.premium && plan !== "pro") {
      showUpgrade(
        tool.name + " est inclus dans Pro",
        "Cet outil est réservé au plan Pro pour garder les traitements rapides et fiables."
      );
      return;
    }

    if (totalBytes > maxBytes) {
      showUpgrade(
        "Passez au Pro pour ce fichier",
        "Votre sélection dépasse 10 Mo. Le plan Pro accepte les PDF jusqu'à 100 Mo."
      );
      return;
    }

    if (usage && usage.remaining <= 0) {
      showUpgrade(
        "Limite gratuite atteinte",
        "Vous avez utilisé vos 3 fichiers gratuits aujourd'hui. Le plan Pro débloque davantage de traitements."
      );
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

  function handleUpgradeError(text: string) {
    if (/limite|pro|lourd|réservée|reservee/i.test(text)) {
      showUpgrade("Une limite gratuite bloque ce traitement", text);
    }
  }

  function runTool() {
    setBusy(true);
    setProgress(0);
    setError("");
    setMessage("");
    setResult(null);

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
        let nextError = text || "Traitement impossible.";
        try { nextError = JSON.parse(text).error; } catch {}
        setError(nextError);
        trackToolEvent("processing_failed", tool.slug, { status: xhr.status });
        handleUpgradeError(nextError);
        return;
      }

      const blob = xhr.response;
      const url = URL.createObjectURL(blob);
      const nextResultName = xhr.getResponseHeader("x-result-filename") || "toolpilot-result";
      const nextMessage = xhr.getResponseHeader("x-toolpilot-message") || "Fichier traité avec succès.";
      const completedAt = new Date().toISOString();
      const inputBytes = totalBytes;
      const outputBytes = blob.size;
      const fileName = files.length > 1 ? files.length + " fichiers PDF" : files[0]?.name || "document.pdf";

      setDownloadUrl(url);
      setResultName(nextResultName);
      setMessage(nextMessage);
      setResult({ inputBytes, outputBytes, fileName, resultName: nextResultName, downloadUrl: url, message: nextMessage, completedAt });
      trackToolEvent("processing_succeeded", tool.slug, { inputBytes, outputBytes });

      storeHistoryItem({
        id: makeId(),
        fileName,
        resultName: nextResultName,
        toolName: tool.name,
        toolSlug: tool.slug,
        inputBytes,
        outputBytes,
        completedAt,
        status: "Terminé"
      });

      const used = Number(xhr.getResponseHeader("x-toolpilot-usage-used") || "0");
      const limit = Number(xhr.getResponseHeader("x-toolpilot-usage-limit") || plans.free.dailyFiles);
      const plan = xhr.getResponseHeader("x-toolpilot-plan") || "free";
      if (used > 0) {
        setUsageInfo((current) => current ? { ...current, plan: plan === "pro" ? "pro" : "free", used, limit, remaining: Math.max(0, limit - used) } : current);
        window.dispatchEvent(new CustomEvent("toolpilot:usage-updated", { detail: { used, limit } }));
      }

      window.setTimeout(() => {
        window.history.replaceState(null, "", "#resultat");
        document.getElementById("resultat")?.scrollIntoView({ block: "start", behavior: "smooth" });
      }, 80);
    };
    xhr.onerror = () => {
      setBusy(false);
      setError("Erreur réseau pendant le traitement.");
    };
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
      const nextError = data.error || "Analyse impossible.";
      setError(nextError);
      handleUpgradeError(nextError);
      return;
    }
    setTables(data.tables);
    setSelectedTables(data.tables.map((table: TablePreview) => table.index));
    setMessage("Sélectionnez les tableaux à exporter.");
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
    setMessage("Excel généré avec les tableaux sélectionnés.");
  }

  const reduction = result && result.inputBytes > 0 ? Math.max(0, Math.round((1 - result.outputBytes / result.inputBytes) * 100)) : 0;

  return (
    <section className="mt-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <UsageCounter variant="compact" />
        <Link href="/pricing" className="inline-flex items-center gap-2 text-sm font-black text-blue-600">
          <Crown className="h-4 w-4" />
          Débloquer Pro
        </Link>
      </div>

      <label
        className={
          "flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center transition " +
          (isOverPlanSize ? "border-amber-300" : "border-slate-300 hover:border-blue-300")
        }
        style={{
          background:
            "repeating-linear-gradient(135deg, #ffffff 0, #ffffff 14px, #f7f9fc 14px, #f7f9fc 22px)"
        }}
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-400 shadow-sm">
          <FileUp className="h-8 w-8" />
        </span>
        <span className="mt-6 text-lg font-black text-slate-950">Déposez votre PDF ici</span>
        <span className="mt-2 text-sm text-slate-500">ou cliquez pour parcourir</span>
        <span className="mt-5 flex flex-wrap justify-center gap-4 text-xs font-semibold text-slate-400">
          <span>PDF uniquement</span>
          <span>•</span>
          <span>Plan {activePlanName}: {usageInfo?.maxBytesLabel || "10 Mo"}</span>
          <span>•</span>
          <span>Pro: 100 Mo</span>
        </span>
        <input className="hidden" type="file" accept="application/pdf,.pdf" multiple={tool.multiple} onChange={(event) => onFiles(event.target.files)} />
      </label>

      {tool.premium && usageInfo?.plan !== "pro" && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="flex items-start gap-3">
            <Crown className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-black">Outil Pro</p>
              <p className="mt-1 leading-6">Cet outil est visible dans le catalogue, mais son traitement est réservé aux utilisateurs Pro.</p>
            </div>
          </div>
        </div>
      )}

      {isOverPlanSize && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-black">Limite gratuite dépassée</p>
              <p className="mt-1 leading-6">Sélection actuelle: {formatBytes(totalBytes)}. Passez au Pro pour traiter jusqu'à 100 Mo.</p>
            </div>
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="mt-5 space-y-2">
          {files.map((file, index) => (
            <div key={file.name + index} className="card flex items-center gap-3 p-3">
              <GripVertical className="h-4 w-4 text-slate-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{file.name}</p>
                <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
              </div>
              {tool.multiple && <button className="btn btn-secondary !min-h-8 px-2" onClick={() => move(index, -1)} type="button">↑</button>}
              {tool.multiple && <button className="btn btn-secondary !min-h-8 px-2" onClick={() => move(index, 1)} type="button">↓</button>}
              <button className="btn btn-secondary !min-h-8 px-2" onClick={() => setFiles(files.filter((_, itemIndex) => itemIndex !== index))} type="button"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {tool.slug === "compress-pdf" && (
        <div className="mt-5 rounded-xl bg-slate-50 p-4">
          <label className="text-sm font-bold text-slate-700">Niveau de compression</label>
          <select className="input mt-2 w-full border-slate-200" value={level} onChange={(event) => setLevel(event.target.value)}>
            <option value="low">Faible</option><option value="medium">Moyen</option><option value="high">Fort</option>
          </select>
        </div>
      )}

      {tool.slug === "clean-pdf" && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="card space-y-3 p-4">
            <label className="block text-sm font-bold">Pages à supprimer (ex: 2,4-5)</label>
            <input className="input w-full" value={removePages} onChange={(event) => setRemovePages(event.target.value)} />
            <label className="block text-sm font-bold">Pages à extraire (optionnel)</label>
            <input className="input w-full" value={extractPages} onChange={(event) => setExtractPages(event.target.value)} />
            <label className="block text-sm font-bold">Rotation</label>
            <select className="input w-full" value={rotation} onChange={(event) => setRotation(event.target.value)}>
              <option value="0">Aucune</option><option value="90">90 degrés</option><option value="180">180 degrés</option><option value="270">270 degrés</option>
            </select>
          </div>
          {previewUrl && <object data={previewUrl} type="application/pdf" className="card h-80 w-full" aria-label="Aperçu PDF" />}
        </div>
      )}

      {tables.length > 0 && (
        <div className="card mt-5 p-4">
          <h3 className="font-black">Tableaux détectés</h3>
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
      {message && !result && <p className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p>}

      <div className="mt-5 flex flex-wrap gap-3">
        <button className="btn btn-primary min-h-[3.25rem] w-full justify-center" onClick={submit} disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {tool.slug === "pdf-to-excel" && !tables.length ? "Analyser les tableaux" : tool.action}
        </button>
        {downloadUrl && !result && <a className="btn btn-secondary" href={downloadUrl} download={resultName}><ArrowDownToLine className="h-4 w-4" />Télécharger</a>}
      </div>

      {result && (
        <section id="resultat" className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                <FileCheck2 className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-emerald-700">Résultat prêt</p>
                <h3 className="mt-2 text-2xl font-black text-slate-950">{result.resultName}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{result.message}</p>
              </div>
            </div>
            <a className="btn btn-primary" href={result.downloadUrl} download={result.resultName}>
              <ArrowDownToLine className="h-4 w-4" />
              Télécharger
            </a>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">Avant</p>
              <p className="mt-2 text-2xl font-black text-slate-950">{formatBytes(result.inputBytes)}</p>
            </div>
            <div className="rounded-xl bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">Après</p>
              <p className="mt-2 text-2xl font-black text-slate-950">{formatBytes(result.outputBytes)}</p>
            </div>
            <div className="rounded-xl bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">Gain</p>
              <p className="mt-2 flex items-center gap-2 text-2xl font-black text-slate-950"><BarChart3 className="h-5 w-5 text-emerald-600" />{reduction}%</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
            <div>
              <p className="font-black text-slate-950">Historique mis à jour</p>
              <p className="mt-1 text-sm text-slate-500">Retrouvez ce traitement dans votre dashboard local.</p>
            </div>
            <Link className="btn btn-secondary" href="/dashboard/files">Voir mes fichiers</Link>
          </div>
        </section>
      )}

      {upgrade && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4">
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Sparkles className="h-6 w-6" />
              </span>
              <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-700" onClick={() => setUpgrade(null)} type="button" aria-label="Fermer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <h2 className="mt-5 text-2xl font-black text-slate-950">{upgrade.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{upgrade.body}</p>
            <div className="mt-5 space-y-3">
              {upgrade.bullets.map((bullet) => (
                <div key={bullet} className="flex items-center gap-3 text-sm font-bold text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  {bullet}
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link className="btn btn-primary" href="/pricing">Voir les tarifs</Link>
              <button className="btn btn-secondary" onClick={() => setUpgrade(null)} type="button">Continuer gratuit</button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
