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
 * Defers heavy below-the-fold sections until the user scrolls within 1200px,
 * keeping initial boot & Preloader lightweight. Once mounted, sections stay
 * mounted (their internal IntersectionObservers pause rAF/canvas/video offscreen)
 * so ScrollTrigger pin positions never shift or jump on reverse scroll.
 */
function StreamedSection({
  children,
  minHeightClass = "min-h-[60svh]",
}: {
  children: React.ReactNode;
  minHeightClass?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (active) return;
    const el = hostRef.current;
    if (!el) return;

    let done = false;
    const mountNow = () => {
      if (done) return;
      done = true;
      setActive(true);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          mountNow();
        }
      },
      { rootMargin: "1600px 0px" }
    );
    io.observe(el);

    const timer = window.setTimeout(mountNow, 900);

    return () => {
      done = true;
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [active]);

  if (active) return <>{children}</>;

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
      <ExperienceShowcaseSection />
      <StreamedSection minHeightClass="min-h-[90svh]">
        <SniperScope />
      </StreamedSection>
      <StreamedSection minHeightClass="min-h-[70svh]">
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
