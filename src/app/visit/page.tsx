import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock, Compass, MapPin, Navigation } from "lucide-react";
import { buildFAQSchema, buildPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { allFaqs } from "@/config/faqs";
import { PageHero } from "@/components/layout/PageHero";
import { VisitActionButtons } from "@/components/ui/VisitActionButtons";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { StructuredData } from "@/components/seo/StructuredData";
import { mediaAssets } from "@/config/media";
import { OpeningStatusBadge } from "@/components/ui/OpeningStatus";

export const metadata = buildPageMetadata({
  title: "Visit Shambhala Adventures | Location & Directions in Palghar",
  description:
    "Plan your visit to Shambhala Adventures near Shambhala Farms, Palghar, Maharashtra. Find location details, visitor preparation tips, and direct enquiry options.",
  path: "/visit",
});

const visitFaqs = allFaqs.filter(
  (f) => f.category === "Location" || f.category === "Bookings" || f.category === "Safety"
);

const prepChecklist = [
  "Wear closed-toe sneakers or sports shoes suitable for outdoor grounds.",
  "Choose breathable, comfortable outdoor attire for Paintball and Cricket.",
  "Share your arrival time after enquiry so ground staff can prep your gear.",
  "Protective safety equipment is provided on-site for all activities.",
];

export default function VisitPage() {
  return (
    <>
      <StructuredData data={buildFAQSchema(visitFaqs)} />

      <PageHero
        eyebrow="Location & Visitor Guide"
        title="Visit Shambhala Adventures."
        description="Located near Shambhala Farms in Palghar, Maharashtra, within an easy drive for weekend outings from Palghar, Thane, and Mumbai."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Visit Us", path: "/visit" },
        ]}
        image={mediaAssets.shambhalaGrounds}
      />

      <section className="bg-ivory py-20 text-charcoal sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid gap-12 lg:grid-cols-12">
          {/* Location & Map */}
          <div className="lg:col-span-7 space-y-6">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-orange">
              Destination Address
            </span>
            <h2 className="display-section font-extrabold text-charcoal">
              {siteConfig.location.fullAddress}
            </h2>

            <div className="overflow-hidden border border-olive/20 bg-olive text-ivory">
              {siteConfig.location.mapsEmbedUrl ? (
                <iframe
                  title="Shambhala Adventures Google Map"
                  src={siteConfig.location.mapsEmbedUrl}
                  className="h-96 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex flex-col justify-between p-8 min-h-[320px] bg-olive-deep">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-orange">
                        Landmark &amp; Directions
                      </span>
                      <p className="mt-2 font-display text-3xl font-bold uppercase text-ivory">
                        Near Shambhala Farms, Palghar
                      </p>
                      <p className="mt-2 max-w-md text-sm text-ivory/75">
                        Open our verified Google Maps pin for turn-by-turn directions from
                        Palghar, Boisar, Vasai-Virar, Thane, and Mumbai.
                      </p>
                    </div>
                    <Compass className="h-8 w-8 text-sand/70 shrink-0" />
                  </div>
                  <div className="mt-8 border-t border-sand/15 pt-4 flex flex-wrap items-center justify-between gap-4">
                    <span className="font-mono text-xs text-sand">
                      Landmark: Shambhala Farms, Palghar, Maharashtra
                    </span>
                    {siteConfig.location.mapsUrl ? (
                      <a
                        href={siteConfig.location.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-orange px-4 py-2 text-xs font-bold uppercase tracking-wider text-charcoal"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        Open in Google Maps
                      </a>
                    ) : (
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange hover:underline"
                      >
                        Request Exact Pin via Enquiry
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Prep Checklist */}
            <div className="border border-olive/20 bg-sand-soft/20 p-7 space-y-4">
              <h3 className="font-display text-2xl font-bold uppercase text-charcoal">
                Before You Arrive
              </h3>
              <ul className="space-y-2.5 text-sm text-olive/85">
                {prepChecklist.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact & Hours Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-charcoal p-8 text-ivory space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-orange">
                  Visitor Information
                </span>
                <OpeningStatusBadge showCountdown />
              </div>
              <h3 className="font-display text-3xl font-extrabold uppercase text-ivory">
                Coordinate Your Visit
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 border-b border-sand/15 pb-4">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-sand">
                      Address
                    </span>
                    <span className="block">{siteConfig.location.fullAddress}</span>
                    {siteConfig.location.mapsUrl && (
                      <a
                        href={siteConfig.location.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-orange hover:underline"
                      >
                        Open in Google Maps
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3 border-b border-sand/15 pb-4">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-sand">
                      Operating Hours
                    </span>
                    <span className="text-ivory/80">
                      {siteConfig.contact.openingHours ??
                        siteConfig.contact.openingHoursPlaceholder}
                    </span>
                  </div>
                </div>
              </div>

              <VisitActionButtons />

              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center gap-2 bg-orange py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-orange-bright transition-colors"
              >
                Go to Visit Enquiry Form
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ivory border-t border-olive/15 py-16 text-charcoal">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 max-w-4xl">
          <h2 className="display-sub font-extrabold text-charcoal mb-6">
            Location &amp; Arrival FAQs
          </h2>
          <FaqAccordion items={visitFaqs} theme="light" />
        </div>
      </section>
    </>
  );
}
