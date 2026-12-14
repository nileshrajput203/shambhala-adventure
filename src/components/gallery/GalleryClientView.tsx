"use client";

import React, { useState } from "react";
import { Camera } from "lucide-react";
import { galleryCollection, type MediaAsset } from "@/config/media";
import { useComingSoonModal } from "@/components/ui/ComingSoonModalContext";
import { useOpeningStatus } from "@/components/ui/OpeningStatus";

const filterOptions: { label: string; value: "all" | MediaAsset["category"] }[] = [
  { label: "All", value: "all" },
  { label: "Paintball", value: "paintball" },
  { label: "Target Shooting", value: "target-shooting" },
  { label: "Archery", value: "archery" },
  { label: "Cricket", value: "cricket" },
  { label: "Café & Garden", value: "cafe-garden" },
  { label: "Groups & Grounds", value: "groups" },
];

export function GalleryClientView() {
  const [filter, setFilter] = useState<string>("all");
  const { openComingSoon } = useComingSoonModal();
  const opening = useOpeningStatus();

  const visibleItems =
    filter === "all"
      ? galleryCollection
      : filter === "groups"
        ? galleryCollection.filter(
            (i) => i.category === "groups" || i.category === "grounds"
          )
        : galleryCollection.filter((i) => i.category === filter);

  return (
    <div className="space-y-10">
      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand/15 pb-6">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter gallery">
          {filterOptions.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(opt.value)}
                className={`border px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  active
                    ? "border-orange bg-orange text-charcoal font-bold"
                    : "border-sand/25 bg-charcoal text-ivory/80 hover:border-orange"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-sand/75">
          {visibleItems.length} {visibleItems.length === 1 ? "slot" : "slots"} · {opening.badgeLabel}
        </span>
      </div>

      {/* Frosted Glass Blur Coming Soon Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((asset, idx) => (
          <button
            key={asset.id}
            type="button"
            onClick={() =>
              openComingSoon({
                activity: asset.category.replace("-", " "),
                source: `gallery_${asset.id}`,
              })
            }
            aria-label={`${asset.category.replace("-", " ")} — Coming Soon`}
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

            {/* Top category tag */}
            <div className="relative z-10 flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 border border-ivory/15 bg-charcoal/70 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-orange">
                  {asset.category.replace("-", " ")}
                </span>
                <Camera className="h-4 w-4 text-sand/60 transition-colors group-hover:text-orange" />
              </div>

              {/* Centered Status label */}
              <div className="my-auto flex flex-col items-center text-center">
                <span className="border border-ivory/20 bg-charcoal/75 px-5 py-2.5 font-display text-2xl font-extrabold uppercase tracking-[0.08em] text-ivory transition-colors group-hover:border-orange/60 group-hover:text-orange sm:text-3xl">
                  {opening.isOpen ? "Dropping Soon" : `Opening ${opening.shortLabel}`}
                </span>
                <span className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-sand/80">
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
    </div>
  );
}
