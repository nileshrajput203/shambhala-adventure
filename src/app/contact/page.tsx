import React, { Suspense } from "react";
import { MapPin, Clock, Phone, Mail, ArrowUpRight } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { getPhoneHref, siteConfig } from "@/config/site";
import { PageHero } from "@/components/layout/PageHero";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { VisitActionButtons } from "@/components/ui/VisitActionButtons";
import { OpeningStatusBadge } from "@/components/ui/OpeningStatus";

export const metadata = buildPageMetadata({
  title: "Plan Your Visit & Booking Enquiry | Shambhala Adventures Palghar",
  description:
    "Enquire online or connect with Shambhala Adventures near Shambhala Farms, Palghar for Paintball, Target Shooting, Archery, Cricket Practice, and group outings.",
  path: "/contact",
});

export default function ContactPage() {
  const phoneHref = getPhoneHref();
  return (
    <>
      <PageHero
        eyebrow="Bookings & Enquiries"
        title="Plan Your Visit."
        description="Tell us when you are visiting, how many people are in your group, and which arenas you want to experience. We confirm availability and details directly."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Contact & Booking", path: "/contact" },
        ]}
      />

      <section className="bg-ivory py-16 text-charcoal sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="border border-olive/15 bg-white p-10 text-sm text-olive/75 shadow-sm">
                  Loading enquiry form...
                </div>
              }
            >
              <EnquiryForm />
            </Suspense>
          </div>

          {/* Direct Contact & Configuration Details */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="border border-olive/15 bg-white p-7 sm:p-8 space-y-6 shadow-sm">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-orange">
                    Direct Channels
                  </span>
                  <OpeningStatusBadge tone="light" showCountdown />
                </div>
                <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-charcoal">
                  Reach Shambhala Adventures
                </h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 border-b border-olive/12 pb-4">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-olive/65">
                      Location
                    </span>
                    <span className="block text-charcoal">{siteConfig.location.fullAddress}</span>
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

                <div className="flex items-start gap-3 border-b border-olive/12 pb-4">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-olive/65">
                      Phone / WhatsApp
                    </span>
                    {phoneHref && siteConfig.contact.phone ? (
                      <a
                        href={phoneHref}
                        className="font-semibold text-charcoal hover:text-orange transition-colors"
                      >
                        {siteConfig.contact.phone}
                      </a>
                    ) : (
                      <span className="text-charcoal/80">
                        {siteConfig.contact.phonePlaceholder}
                      </span>
                    )}
                  </div>
                </div>

                {siteConfig.contact.email && (
                  <div className="flex items-start gap-3 border-b border-olive/12 pb-4">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-olive/65">
                        Email
                      </span>
                      <a
                        href={`mailto:${siteConfig.contact.email}`}
                        className="text-charcoal/85 hover:text-orange transition-colors"
                      >
                        {siteConfig.contact.email}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-olive/65">
                      Hours
                    </span>
                    <span className="text-charcoal/80">
                      {siteConfig.contact.openingHours ??
                        siteConfig.contact.openingHoursPlaceholder}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <VisitActionButtons tone="light" />
              </div>
            </div>

            <div className="border border-olive/15 bg-white p-6 text-xs leading-relaxed text-olive/75 shadow-sm">
              <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-charcoal font-semibold mb-2">
                Serving Visitors From
              </span>
              Palghar · Boisar · Vasai-Virar · Thane · Mumbai &amp; surrounding Maharashtra
              regions.
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
