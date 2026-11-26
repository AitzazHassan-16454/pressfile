"use client";

import { useEffect } from "react";
import { SITE_CONFIG } from "@/lib/site";

interface AdSlotProps {
  slotId: string;
  variant?: "leaderboard" | "rectangle";
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * CLS-safe ad container positioned away from interactive tool buttons to comply
 * with Google AdSense layout and invalid-click guidelines.
 * Renders nothing in production until NEXT_PUBLIC_ADSENSE_CLIENT_ID is configured.
 */
export function AdSlot({ slotId, variant = "leaderboard", className = "" }: AdSlotProps) {
  const clientId = SITE_CONFIG.adsenseClientId;
  const minHeight = variant === "rectangle" ? "min-h-[250px]" : "min-h-[96px]";

  useEffect(() => {
    if (!clientId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push errors in strict mode
    }
  }, [clientId, slotId]);

  if (!clientId) {
    return null;
  }

  return (
    <aside aria-label="Advertisement" className={`my-8 ${className}`}>
      <div className="mb-1 text-center text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
        Advertisement
      </div>
      <div className={`flex w-full items-center justify-center overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] ${minHeight}`}>
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block" }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
