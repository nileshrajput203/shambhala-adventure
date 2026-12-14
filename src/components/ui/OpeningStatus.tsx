"use client";

import React, { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { getOpeningState, type OpeningState } from "@/config/site";

// Deterministic initial snapshot so SSR and first client render match cleanly with cacheComponents
const INITIAL_OPENING_STATE = getOpeningState(new Date("2026-12-14T00:00:00+05:30"));

export function useOpeningStatus(): OpeningState {
  const [status, setStatus] = useState<OpeningState>(INITIAL_OPENING_STATE);

  useEffect(() => {
    const sync = () => setStatus(getOpeningState(new Date()));
    sync();

    const onVisibility = () => {
      if (!document.hidden) sync();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return status;
}

export function OpeningStatusBadge({
  tone = "dark",
  showCountdown = false,
  className = "",
}: {
  tone?: "dark" | "light";
  showCountdown?: boolean;
  className?: string;
}) {
  const status = useOpeningStatus();
  const countdownText =
    !status.isOpen && showCountdown && status.daysRemaining > 0
      ? ` · ${status.daysRemaining} ${status.daysRemaining === 1 ? "Day" : "Days"} Left`
      : "";

  const baseClass =
    tone === "light"
      ? "border-orange bg-orange text-charcoal shadow-[0_4px_14px_rgba(245,124,0,0.22)]"
      : "border-orange-bright bg-orange text-charcoal shadow-[0_6px_20px_rgba(245,124,0,0.28)]";

  return (
    <span
      className={`inline-flex items-center gap-2 border px-3.5 py-1.5 font-mono text-[11px] font-extrabold uppercase tracking-[0.16em] ${baseClass} ${className}`}
    >
      <Calendar className="h-3.5 w-3.5 shrink-0 text-charcoal" />
      <span>
        {status.badgeLabel}
        {countdownText}
      </span>
    </span>
  );
}
