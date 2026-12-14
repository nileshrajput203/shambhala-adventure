"use client";

import React from "react";
import { Camera } from "lucide-react";
import type { MediaAsset } from "@/config/media";
import { useComingSoonModal } from "@/components/ui/ComingSoonModalContext";
import { useOpeningStatus } from "@/components/ui/OpeningStatus";

export function ActivityGallery({ items }: { items: MediaAsset[] }) {
  const { openComingSoon } = useComingSoonModal();
  const opening = useOpeningStatus();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, idx) => (
        <button
          key={`${item.id}-${idx}`}
          type="button"
          onClick={() =>
            openComingSoon({
              activity: item.category.replace("-", " "),
              source: `activity_gallery_${item.id}`,
            })
          }
          aria-label={`${item.category.replace("-", " ")} photo coming soon`}
          className="group relative aspect-[4/3] w-full overflow-hidden border border-ivory/15 bg-charcoal-card/70 text-left cursor-pointer transition-colors hover:border-orange/60"
        >
          {/* Ambient radial glow layer (zero runtime blur filter cost) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
            style={{
              background:
                idx % 2 === 0
                  ? "radial-gradient(circle at 12% 10%, rgba(245,124,0,0.2), transparent 52%), radial-gradient(circle at 88% 90%, rgba(31,42,31,0.58), transparent 56%), linear-gradient(135deg, rgba(248,246,239,0.11), rgba(248,246,239,0.02))"
                  : "radial-gradient(circle at 88% 10%, rgba(245,124,0,0.2), transparent 52%), radial-gradient(circle at 12% 90%, rgba(31,42,31,0.58), transparent 56%), linear-gradient(135deg, rgba(248,246,239,0.11), rgba(248,246,239,0.02))",
            }}
          />

          <div className="relative z-10 flex h-full flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 border border-ivory/15 bg-charcoal/70 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-orange">
                {item.category.replace("-", " ")}
              </span>
              <Camera className="h-4 w-4 text-sand/60 transition-colors group-hover:text-orange" />
            </div>

            <div className="my-auto flex flex-col items-center text-center">
              <span className="border border-ivory/20 bg-charcoal/75 px-5 py-2 font-display text-2xl font-extrabold uppercase tracking-[0.08em] text-ivory transition-colors group-hover:border-orange/60 group-hover:text-orange">
                {opening.isOpen ? "Dropping Soon" : `Opening ${opening.shortLabel}`}
              </span>
              <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-sand/80">
                {opening.isOpen
                  ? "Real On-Site Visuals Dropping Soon"
                  : `Opening ${opening.dateLabel} · Pre-Book Slot`}
              </span>
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/55">
              Tap to get notified
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
