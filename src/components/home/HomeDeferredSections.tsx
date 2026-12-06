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
 * Defers heavy below-the-fold sections until either the user scrolls near them
 * (within 1200px) or the browser is idle after initial paint, preventing
 * main-thread contention with the Preloader and Hero on initial load/reload.
 */
function LazySection({
  children,
  minHeightClass = "min-h-[60svh]",
  idleDelayMs = 1200,
}: {
  children: React.ReactNode;
  minHeightClass?: string;
  idleDelayMs?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const el = hostRef.current;
    if (!el) return;

    let done = false;
    const mountNow = () => {
      if (done) return;
      done = true;
      setMounted(true);
    };

    try {
      if (window.localStorage.getItem("sh_visited_v1") === "1") {
        mountNow();
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          mountNow();
        }
      },
      { rootMargin: "1200px 0px" }
    );
    io.observe(el);

    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(
          mountNow
        );
      } else {
        mountNow();
      }
    }, idleDelayMs);

    return () => {
      done = true;
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [mounted, idleDelayMs]);

  if (mounted) return <>{children}</>;

  return <div ref={hostRef} className={minHeightClass} aria-hidden="true" />;
}

/**
 * Client-side dynamic wrapper so Next.js 16 Partial Prefetching validates cleanly
 * and below-the-fold WebGL/GSAP/Canvas chunks code-split without delaying Hero/Preloader.
 */
export function HomeDeferredSections() {
  return (
    <>
      <MapTrailSection />
      <NightToDaySection />
      <LazySection minHeightClass="min-h-[80svh]" idleDelayMs={1100}>
        <ExperienceShowcaseSection />
      </LazySection>
      <LazySection minHeightClass="min-h-[90svh]" idleDelayMs={1400}>
        <SniperScope />
      </LazySection>
      <LazySection minHeightClass="min-h-[70svh]" idleDelayMs={1600}>
        <AdventureReelsSection />
      </LazySection>
      <LazySection minHeightClass="min-h-[60svh]" idleDelayMs={1800}>
        <FaqShowcaseSection />
      </LazySection>
      <LazySection minHeightClass="min-h-[50svh]" idleDelayMs={2000}>
        <LocationAeoCtaSection />
      </LazySection>
    </>
  );
}
