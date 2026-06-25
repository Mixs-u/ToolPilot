"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, FileText } from "lucide-react";
import { formatBytes } from "@/lib/format";

export type LocalHistoryItem = {
  id: string;
  fileName: string;
  resultName: string;
  toolName: string;
  toolSlug: string;
  inputBytes: number;
  outputBytes: number;
  completedAt: string;
  status: "Terminé";
};

export const historyStorageKey = "toolpilot_file_history";

function readHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(historyStorageKey);
    return raw ? (JSON.parse(raw) as LocalHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function storeHistoryItem(item: LocalHistoryItem) {
  if (typeof window === "undefined") return;
  const next = [item, ...readHistory()].slice(0, 20);
  window.localStorage.setItem(historyStorageKey, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("toolpilot:history-updated"));
}

export function LocalFileHistory({ compact = false }: { compact?: boolean }) {
  const [items, setItems] = useState<LocalHistoryItem[]>([]);

  useEffect(() => {
    function refresh() {
      setItems(readHistory());
    }

    refresh();
    window.addEventListener("toolpilot:history-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("toolpilot:history-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const visibleItems = useMemo(() => (compact ? items.slice(0, 4) : items), [compact, items]);

  if (!items.length) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_10px_24px_rgba(15,23,42,.04)]">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-black text-slate-950">Aucun fichier traité</h2>
            <p className="mt-1 text-sm text-slate-500">Vos prochains traitements apparaîtront ici automatiquement.</p>
          </div>
        </div>
        <Link href="/tools" className="btn btn-primary mt-5">Utiliser un outil</Link>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_10px_24px_rgba(15,23,42,.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950">{compact ? "Derniers fichiers" : "Mes fichiers traités"}</h2>
          <p className="mt-1 text-sm text-slate-500">Historique local de ce navigateur.</p>
        </div>
        {compact && <Link href="/dashboard/files" className="text-sm font-bold text-blue-600">Voir tout</Link>}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="border-b py-3">Fichier</th>
              <th className="border-b py-3">Outil</th>
              <th className="border-b py-3">Avant</th>
              <th className="border-b py-3">Après</th>
              <th className="border-b py-3">Date</th>
              <th className="border-b py-3">Statut</th>
              <th className="border-b py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((item) => (
              <tr key={item.id}>
                <td className="border-b py-3 font-bold text-slate-900">{item.fileName}</td>
                <td className="border-b py-3 text-slate-600">{item.toolName}</td>
                <td className="border-b py-3 text-slate-600">{formatBytes(item.inputBytes)}</td>
                <td className="border-b py-3 text-slate-600">{formatBytes(item.outputBytes)}</td>
                <td className="border-b py-3 text-slate-600">{new Date(item.completedAt).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</td>
                <td className="border-b py-3"><span className="badge bg-emerald-50 text-emerald-700">{item.status}</span></td>
                <td className="border-b py-3 text-right">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                    <ArrowDownToLine className="h-4 w-4" />
                    Disponible après traitement
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
