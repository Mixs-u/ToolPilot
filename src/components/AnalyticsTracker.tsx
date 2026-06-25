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
      metadata: { referrer: document.referrer ? new URL(document.referrer).pathname : null, width: window.innerWidth }
    };
    navigator.sendBeacon?.("/api/analytics", new Blob([JSON.stringify(payload)], { type: "application/json" })) ||
      fetch("/api/analytics", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), keepalive: true });
  }, [pathname]);
  return null;
}
