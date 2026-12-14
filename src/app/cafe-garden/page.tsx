import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Coffee, Sun, Trees } from "lucide-react";
import { cafeGardenData } from "@/config/activities";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { ActivityGallery } from "@/components/adventures/ActivityGallery";

export const metadata = buildPageMetadata({
  title: "Café & Garden Outdoor Relaxation | Shambhala Adventures Palghar",
  description:
    "Take a break between outdoor games at the Shambhala Adventures Café & Garden near Shambhala Farms, Palghar, with open-air seating, snacks, and cold drinks.",
  path: "/cafe-garden",
  image: "/images/cafe-garden-poster.jpg",
});

export default function CafeGardenPage() {
  return (
    <>
      <PageHero
        eyebrow="Refresh & Unwind · Palghar"
        title="Café & Outdoor Garden."
        description={cafeGardenData.summary}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Café & Garden", path: "/cafe-garden" },
        ]}
        image={cafeGardenData.heroImage}
      >
        <Link
          href="/contact?activity=cafe-garden"
          className="inline-flex items-center gap-2 bg-orange px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-orange-bright transition-colors"
        >
          Plan Your Visit
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </PageHero>

      <section className="bg-ivory py-20 text-charcoal sm:py-28 sh-topo-light">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-orange">
                Café &amp; Garden
              </span>
              <h2 className="display-section font-extrabold text-charcoal">
                Take a Breather Between Sessions.
              </h2>
              <p className="text-base leading-relaxed text-olive/85">
                Our small café and shaded garden lawn sit right next to the active arenas, so
                families, spectators, and players taking a break can grab cold drinks and
                snacks under tree cover.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 border border-olive/15 bg-sand-soft/20 p-4">
                  <Coffee className="mt-0.5 h-5 w-5 text-orange shrink-0" />
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase text-charcoal">
                      Small Café &amp; Refreshments
                    </h3>
                    <p className="text-xs text-olive/80 mt-1">
                      Light snacks and cold drinks between Paintball or Cricket rounds.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border border-olive/15 bg-sand-soft/20 p-4">
                  <Sun className="mt-0.5 h-5 w-5 text-orange shrink-0" />
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase text-charcoal">
                      Open-Air Seating
                    </h3>
                    <p className="text-xs text-olive/80 mt-1">
                      Timber tables and lawn seating welcoming friends, couples, and families.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border border-olive/15 bg-sand-soft/20 p-4">
                  <Trees className="mt-0.5 h-5 w-5 text-orange shrink-0" />
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase text-charcoal">
                      Green Palghar Surroundings
                    </h3>
                    <p className="text-xs text-olive/80 mt-1">
                      Shaded by trees near Shambhala Farms away from city traffic.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative mx-auto aspect-[3/4] w-full max-w-[440px] overflow-hidden">
              <Image
                src={cafeGardenData.heroImage.src}
                alt={cafeGardenData.heroImage.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="object-cover"
              />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-charcoal py-20 text-ivory sh-tactical-grid">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-orange">
              Environment Preview
            </span>
            <h2 className="mt-2 display-section font-extrabold text-ivory">
              Garden &amp; Grounds Gallery
            </h2>
          </div>
          <ActivityGallery items={cafeGardenData.gallery} />
        </div>
      </section>
    </>
  );
}
