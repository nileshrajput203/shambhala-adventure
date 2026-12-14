import React from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Navigation } from "lucide-react";
import { siteConfig } from "@/config/site";
import { MagneticButton, SplitTextReveal } from "@/components/motion/GsapEngine";
import { EnquireTriggerButton } from "@/components/ui/EnquireTriggerButton";
import { OpeningStatusBadge } from "@/components/ui/OpeningStatus";

export function LocationAeoCtaSection() {
  return (
    <section
      aria-label="Live Location Map and Visit CTA"
      className="relative overflow-hidden border-t border-sand/15 bg-charcoal py-16 text-ivory sm:py-20 lg:py-24 sh-topo-dark"
    >
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left: Location CTA & Actions */}
          <div className="lg:col-span-5 text-center lg:text-left">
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

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
              <MagneticButton>
                <EnquireTriggerButton
                  source="location_aeo_cta"
                  className="inline-flex items-center gap-2.5 bg-orange px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-charcoal hover:bg-orange-bright transition-colors"
                >
                  Enquire Now
                  <ArrowUpRight className="h-4 w-4" />
                </EnquireTriggerButton>
              </MagneticButton>
              <Link
                href="/adventures"
                className="inline-flex items-center gap-2 border border-sand/45 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-ivory hover:border-orange hover:text-orange transition-colors"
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
          </div>

          {/* Right: Live Interactive Google Map (Dark-Themed Blend) */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden border border-sand/30 bg-charcoal-card shadow-[0_24px_64px_rgba(0,0,0,0.72)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand/20 bg-olive-deep px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-ivory/95">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange" />
                  Live Satellite Map · Shambhala Adventures
                </div>
                {siteConfig.location.mapsUrl && (
                  <a
                    href={siteConfig.location.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-orange-bright hover:underline"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Open In Maps
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {siteConfig.location.mapsEmbedUrl && (
                <div className="relative bg-[#141716]">
                  <iframe
                    title="Shambhala Adventures Live Satellite Map"
                    src={siteConfig.location.mapsEmbedUrl}
                    className="h-[300px] w-full border-0 sm:h-[360px] lg:h-[400px] [filter:brightness(0.88)_contrast(1.06)_saturate(0.92)]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  {/* Subtle edge vignette to blend frame seamlessly into dark border */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(11,11,11,0.55)]"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
