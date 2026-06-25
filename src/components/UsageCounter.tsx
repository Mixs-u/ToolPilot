"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Crown, Gauge } from "lucide-react";

type Usage = {
  plan: "free" | "pro";
  used: number;
  limit: number;
  remaining: number;
  maxBytesLabel: string;
};

const fallbackUsage: Usage = {
  plan: "free",
  used: 0,
  limit: 3,
  remaining: 3,
  maxBytesLabel: "10 Mo"
};

export function UsageCounter({ variant = "card", className = "" }: { variant?: "card" | "compact"; className?: string }) {
  const [usage, setUsage] = useState<Usage>(fallbackUsage);

  useEffect(() => {
    let active = true;

    async function loadUsage() {
      try {
        const response = await fetch("/api/usage", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        if (active) setUsage(data);
      } catch {
        if (active) setUsage(fallbackUsage);
      }
    }

    function onUsageUpdated(event: Event) {
      const detail = (event as CustomEvent<Partial<Usage>>).detail;
      if (detail?.used !== undefined && detail?.limit !== undefined) {
        setUsage((current) => ({
          ...current,
          ...detail,
          remaining: Math.max(0, Number(detail.limit) - Number(detail.used))
        }));
      } else {
        loadUsage();
      }
    }

    loadUsage();
    window.addEventListener("toolpilot:usage-updated", onUsageUpdated);
    return () => {
      active = false;
      window.removeEventListener("toolpilot:usage-updated", onUsageUpdated);
    };
  }, []);

  const percent = Math.min(100, Math.round((usage.used / usage.limit) * 100));
  const planLabel = usage.plan === "pro" ? "Pro" : "gratuit";

  if (variant === "compact") {
    return (
      <div className={"inline-flex flex-wrap items-center justify-center gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-800 " + className}>
        <Gauge className="h-4 w-4" />
        <span>{usage.used} / {usage.limit} fichiers utilisés aujourd'hui</span>
        {usage.plan !== "pro" && (
          <Link href="/pricing" className="inline-flex items-center gap-1 text-blue-700 underline underline-offset-4">
            Passer au Pro <Crown className="h-4 w-4" />
          </Link>
        )}
      </div>
    );
  }

  return (
    <section className={"rounded-xl border border-blue-100 bg-blue-50 p-5 " + className}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-blue-700">Usage {planLabel}</p>
          <h3 className="mt-2 text-2xl font-black text-slate-950">{usage.remaining} restant{usage.remaining > 1 ? "s" : ""}</h3>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
          <Gauge className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-4 h-2 rounded-full bg-white">
        <div className="h-2 rounded-full bg-blue-600" style={{ width: percent + "%" }} />
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        {usage.used} / {usage.limit} fichiers aujourd'hui. Limite actuelle: {usage.maxBytesLabel} par fichier.
      </p>
      {usage.plan !== "pro" && (
        <Link href="/pricing" className="btn btn-primary mt-4 w-full">
          Passer au Pro
        </Link>
      )}
    </section>
  );
}
