"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarClock } from "lucide-react";
import { siteConfig } from "@/config/site";
import { FlipClock } from "@/components/ui/flip-clock";

// Target midnight IST on 18th December 2026
const LAUNCH_TARGET_DATE = new Date(
  `${siteConfig.opening.dateIso}T00:00:00+05:30`,
);

export function LaunchCountdownStrip() {
  const [launched, setLaunched] = useState(false);

  useEffect(() => {
    const syncLaunched = () => {
      if (Date.now() >= LAUNCH_TARGET_DATE.getTime()) {
        setLaunched(true);
      }
    };
    const rafId = window.requestAnimationFrame(syncLaunched);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleComplete = useCallback(() => {
    setLaunched(true);
  }, []);

  return (
    <section
      aria-label="Shambhala Adventures Launch Countdown"
      className="relative z-10 border-y border-white/15 bg-[#101510] py-4 text-white sm:py-5"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-5 sm:px-8 lg:flex-row lg:gap-6 lg:px-12">
        {/* Left: Launch Announcement */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-white/90 sm:text-[11px]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
            <CalendarClock className="h-3.5 w-3.5 text-white" />
            <span>
              {launched
                ? `Doors Open · Since ${siteConfig.opening.dateLabel}`
                : `Launching ${siteConfig.opening.dateLabel}`}
            </span>
          </div>
          <p className="mt-1 font-display text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
            {launched
              ? "Shambhala Adventures Is Live In Palghar"
              : "Shambhala Adventures Grand Launch Countdown"}
          </p>
        </div>

        {/* Right: White Flip-Clock Countdown + CTA */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          {!launched ? (
            <FlipClock
              countdown
              targetDate={LAUNCH_TARGET_DATE}
              showDays="always"
              showLabels
              size="sm"
              variant="white"
              onComplete={handleComplete}
            />
          ) : (
            <span className="border border-white/40 bg-white px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-charcoal">
              Now Open In Palghar
            </span>
          )}

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 bg-white px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal transition-colors hover:bg-ivory sm:px-5"
          >
            {launched ? "Book Slot" : "Pre-Book"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
