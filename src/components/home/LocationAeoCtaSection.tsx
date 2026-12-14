import React from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Navigation } from "lucide-react";
import { siteConfig } from "@/config/site";
import { MagneticButton, SplitTextReveal } from "@/components/motion/GsapEngine";
import { EnquireTriggerButton } from "@/components/ui/EnquireTriggerButton";
import { OpeningStatusBadge } from "@/components/ui/OpeningStatus";

function LocationActionButtons() {
  return (
    <>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3.5 lg:justify-start">
        <MagneticButton className="w-full sm:w-auto">
          <EnquireTriggerButton
            source="location_aeo_cta"
            className="inline-flex w-full items-center justify-center gap-2.5 bg-orange px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-charcoal hover:bg-orange-bright transition-colors sm:w-auto"
          >
            Enquire Now
            <ArrowUpRight className="h-4 w-4" />
          </EnquireTriggerButton>
        </MagneticButton>
        <Link
          href="/adventures"
          className="inline-flex w-full items-center justify-center gap-2 border border-sand/45 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-ivory hover:border-orange hover:text-orange transition-colors sm:w-auto"
        >
          Explore Activities
        </Link>
      </div>

      {siteConfig.location.mapsUrl && (
        <div className="mt-4 flex justify-center lg:justify-start">
          <a
            href={siteConfig.location.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-sand-soft transition-colors hover:text-orange"
          >
            <MapPin className="h-3.5 w-3.5 text-orange" />
            Get Turn-by-Turn Directions
            <ArrowUpRight className="h-3.5 w-3.5 text-orange" />
          </a>
        </div>
      )}
    </>
  );
}

export function LocationAeoCtaSection() {
  return (
    <section
      aria-label="Live Location Map and Visit CTA"
      className="relative overflow-hidden border-t border-sand/15 bg-charcoal py-14 text-ivory sm:py-20 lg:py-24 sh-topo-dark"
    >
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left: Location CTA & Actions */}
          <div className="min-w-0 lg:col-span-5 text-center lg:text-left">
            <div className="flex flex-col items-center gap-3 lg:items-start">
              <OpeningStatusBadge showCountdown />
              <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-ivory/90 sm:text-sm">
                Near Shambhala Farms · Palghar
              </span>
            </div>

            <SplitTextReveal
              text="Spend the Day Outdoors in Palghar."
              as="h2"
              className="mx-auto mt-3.5 max-w-2xl display-section font-extrabold text-ivory lg:mx-0"
            />

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ivory/80 lg:mx-0">
              Vevoor Village Rd, Bhandarali Nagar, Palghar, Maharashtra 401404 — an easy
              weekend drive from Palghar, Boisar, Vasai-Virar, Thane, and Mumbai.
            </p>

            <div className="hidden lg:block">
              <LocationActionButtons />
            </div>
          </div>

          {/* Right: Live Interactive Google Map (Satellite View) */}
          <div className="min-w-0 w-full lg:col-span-7">
            <div className="w-full overflow-hidden border border-sand/30 bg-charcoal-card shadow-[0_24px_64px_rgba(0,0,0,0.72)]">
              <div className="flex items-center justify-between gap-2 border-b border-sand/20 bg-olive-deep px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ivory/95 sm:text-xs sm:tracking-[0.16em]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-orange sm:h-2.5 sm:w-2.5" />
                  <span className="truncate">
                    Live Satellite Map
                    <span className="hidden sm:inline"> · Shambhala Adventures</span>
                  </span>
                </div>
                {siteConfig.location.mapsUrl && (
                  <a
                    href={siteConfig.location.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-orange-bright hover:underline sm:text-xs sm:tracking-[0.16em]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Open In Maps
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {siteConfig.location.mapsEmbedUrl && (
                <div className="relative h-[280px] w-full bg-[#141716] sm:h-[360px] lg:h-[400px]">
                  <iframe
                    title="Shambhala Adventures Live Satellite Map"
                    src={siteConfig.location.mapsEmbedUrl}
                    className="absolute inset-0 block h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  {/* Subtle edge vignette & tint to blend satellite frame into dark border */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-black/10 shadow-[inset_0_0_28px_rgba(11,11,11,0.55)]"
                  />
                </div>
              )}
            </div>

            {/* Mobile & Tablet Action Buttons Below Map */}
            <div className="lg:hidden">
              <LocationActionButtons />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
