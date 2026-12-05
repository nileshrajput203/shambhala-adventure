"use client";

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
 * Client-side dynamic wrapper so Next.js 16 Partial Prefetching validates cleanly
 * and below-the-fold WebGL/GSAP/Canvas chunks code-split without delaying Hero/Preloader.
 */
export function HomeDeferredSections() {
  return (
    <>
      <MapTrailSection />
      <NightToDaySection />
      <ExperienceShowcaseSection />
      <SniperScope />
      <AdventureReelsSection />
      <FaqShowcaseSection />
      <LocationAeoCtaSection />
    </>
  );
}
