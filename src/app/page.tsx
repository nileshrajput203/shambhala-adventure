import React from "react";
import { buildFAQSchema, buildPageMetadata } from "@/lib/seo";
import { homeShowcaseFaqs } from "@/config/faqs";
import { StructuredData } from "@/components/seo/StructuredData";
import { HeroSection } from "@/components/home/HeroSection";
import { LaunchCountdownStrip } from "@/components/home/LaunchCountdownStrip";
import { MapTrailSection } from "@/components/home/MapTrailSection";
import { NightToDaySection } from "@/components/home/NightToDaySection";
import { ExperienceShowcaseSection } from "@/components/home/ExperienceShowcaseSection";
import { SniperScope } from "@/components/ui/sniper-scope";
import { AdventureReelsSection } from "@/components/home/AdventureReelsSection";
import { FaqShowcaseSection } from "@/components/home/FaqShowcaseSection";
import { LocationAeoCtaSection } from "@/components/home/LocationAeoCtaSection";

export const metadata = buildPageMetadata({
  title: "Shambhala Adventures | Outdoor Adventure Park in Palghar near Mumbai",
  description:
    "Outdoor Paintball Arena, Target Shooting, Archery, Cricket Practice Machine & Café Garden near Shambhala Farms in Palghar, Maharashtra. Built for weekend outings from Palghar, Thane, and Mumbai.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <StructuredData data={buildFAQSchema(homeShowcaseFaqs)} />
      <HeroSection />
      <LaunchCountdownStrip />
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
