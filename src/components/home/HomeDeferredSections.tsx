"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const MapTrailSection = dynamic(() =>
  import("@/components/home/MapTrailSection").then((m) => m.MapTrailSection)
);
const NightToDaySection = dynamic(() =>
  import("@/components/home/NightToDaySection").then((m) => m.NightToDaySection)
);
const ExperienceShowcaseSection = dynamic(() =>
  import("@/components/home/ExperienceShowcaseSection").then(
    (m) => m.ExperienceShowcaseSection
  )
);
const SniperScope = dynamic(() =>
  import("@/components/ui/sniper-scope").then((m) => m.SniperScope)
);
const AdventureReelsSection = dynamic(() =>
  import("@/components/home/AdventureReelsSection").then(
    (m) => m.AdventureReelsSection
  )
);
const FaqShowcaseSection = dynamic(() =>
  import("@/components/home/FaqShowcaseSection").then(
    (m) => m.FaqShowcaseSection
  )
);
const LocationAeoCtaSection = dynamic(() =>
  import("@/components/home/LocationAeoCtaSection").then(
    (m) => m.LocationAeoCtaSection
  )
);

/**
 * Viewport-Streamed Section (PS6 / GTA-style chunk streaming):
 * - Phase 1 (Dormant): Renders a lightweight sized placeholder until the user
 *   scrolls within `enterMargin` (1000px), keeping initial boot & Hero 100% free.
 * - Phase 2 (Active): Streams in the section chunk & mounts its GPU/Canvas/Video.
 * - Phase 3 (Culled, when `unloadOffscreen` is true): Releases heavy GPU/Canvas/Video
 *   sections when scrolled far away (`leaveMargin`: 2200px), locking measured height
 *   so there is zero layout shift while shifting 100% of device power to the active zone.
 */
function StreamedSection({
  children,
  minHeightClass = "min-h-[60svh]",
  unloadOffscreen = false,
}: {
  children: React.ReactNode;
  minHeightClass?: string;
  unloadOffscreen?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const enterIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
        }
      },
      { rootMargin: "1000px 0px" }
    );
    enterIo.observe(el);

    let leaveIo: IntersectionObserver | null = null;
    if (unloadOffscreen) {
      leaveIo = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            const h = el.getBoundingClientRect().height;
            if (h > 100) setLockedHeight(Math.round(h));
            setActive(false);
          }
        },
        { rootMargin: "2200px 0px" }
      );
      leaveIo.observe(el);
    }

    return () => {
      enterIo.disconnect();
      leaveIo?.disconnect();
    };
  }, [unloadOffscreen]);

  return (
    <div
      ref={hostRef}
      className={`sh-stream-section ${active ? "" : minHeightClass}`}
      style={!active && lockedHeight ? { minHeight: `${lockedHeight}px` } : undefined}
    >
      {active ? children : null}
    </div>
  );
}

/**
 * Client-side dynamic wrapper so Next.js 16 Partial Prefetching validates cleanly
 * and below-the-fold WebGL/GSAP/Canvas chunks stream in only near the active viewport.
 */
export function HomeDeferredSections() {
  return (
    <>
      <MapTrailSection />
      <NightToDaySection />
      <StreamedSection minHeightClass="min-h-[80svh]" unloadOffscreen>
        <ExperienceShowcaseSection />
      </StreamedSection>
      <StreamedSection minHeightClass="min-h-[90svh]" unloadOffscreen>
        <SniperScope />
      </StreamedSection>
      <StreamedSection minHeightClass="min-h-[70svh]" unloadOffscreen>
        <AdventureReelsSection />
      </StreamedSection>
      <StreamedSection minHeightClass="min-h-[60svh]">
        <FaqShowcaseSection />
      </StreamedSection>
      <StreamedSection minHeightClass="min-h-[50svh]">
        <LocationAeoCtaSection />
      </StreamedSection>
    </>
  );
}
