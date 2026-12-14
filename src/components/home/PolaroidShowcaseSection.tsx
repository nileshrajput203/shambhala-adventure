"use client";

import React from "react";
import PolaroidLineCarousel, { type Slide } from "@/components/ui/polaroid-line-carousel";
import { useOpeningStatus } from "@/components/ui/OpeningStatus";

const polaroidSlides: Slide[] = [
  {
    title: "Paintball Arena",
    caption: "Wooden bunkers, team tactics, and paint-splattered cover in Palghar.",
    palette: "dusk",
    seed: 14,
  },
  {
    title: "Target Shooting",
    caption: "Steady aim and supervised range focus under the trees.",
    palette: "alpine",
    seed: 8,
  },
  {
    title: "Open-Air Archery",
    caption: "Traditional recurve bows and straw targets in open sunlight.",
    palette: "dawn",
    seed: 3,
  },
  {
    title: "Cricket Practice Net",
    caption: "Automated bowling-machine overs built for clean timing.",
    palette: "mist",
    seed: 21,
  },
  {
    title: "Café & Garden",
    caption: "Shaded lawn tables and cold drinks between rounds.",
    palette: "dawn",
    seed: 34,
  },
  {
    title: "Palghar Grounds",
    caption: "Green open air near Shambhala Farms, away from city traffic.",
    palette: "alpine",
    seed: 55,
  },
];

export function PolaroidShowcaseSection() {
  const opening = useOpeningStatus();
  const statusLabel = opening.isOpen ? "Now Open" : `Opening ${opening.shortLabel}`;

  return (
    <section aria-label="Shambhala Snapshot Line" className="relative border-t border-olive/15 bg-ivory">
      <div className="pointer-events-none absolute inset-x-0 top-6 z-10 flex justify-center px-4">
        <span className="border border-olive/25 bg-ivory/90 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-orange">
          {statusLabel}
        </span>
      </div>
      <PolaroidLineCarousel
        slides={polaroidSlides}
        height="clamp(520px, 76svh, 680px)"
        background="#F8F6EF"
        ink="#0B0B0B"
        string="#8a7f72"
        overlayLabel={statusLabel}
        className="sh-topo-light"
        ariaLabel="Shambhala Adventures polaroid line carousel"
      />
    </section>
  );
}
