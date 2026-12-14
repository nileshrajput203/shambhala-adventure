import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Compass, Crown, ShieldCheck, Users } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { mediaAssets } from "@/config/media";
import { siteConfig } from "@/config/site";
import { ImageMaskReveal } from "@/components/motion/GsapEngine";

export const metadata = buildPageMetadata({
  title: "About Shambhala Adventures | Outdoor Adventure Culture in Palghar",
  description:
    "Discover the vision, philosophy, and outdoor adventure culture behind Shambhala Adventures near Shambhala Farms, Palghar, Maharashtra.",
  path: "/about",
  image: "/images/cafe-garden-poster.jpg",
});

const coreValues = [
  {
    icon: ShieldCheck,
    title: "Safe & Trusted",
    text: "Supervised rounds, clear safety briefings, and protective gear provided across every arena.",
  },
  {
    icon: Compass,
    title: "Adventurous & Exciting",
    text: "Four outdoor arenas built for active competition, focus, and group challenges.",
  },
  {
    icon: Crown,
    title: "Premium Experience",
    text: "Well-kept outdoor game zones paired with a shaded Café and Garden.",
  },
  {
    icon: Users,
    title: "For Everyone",
    text: "Open to friends, couples, families, college groups, and corporate teams across Palghar, Thane, and Mumbai.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Story"
        title="More Than a Game. It's an Adventure."
        description="Shambhala Adventures is an outdoor recreation destination near Shambhala Farms, Palghar, giving visitors from Mumbai, Thane, and Palghar a green place to play together."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "About Shambhala", path: "/about" },
        ]}
        image={mediaAssets.shambhalaGrounds}
      />

      {/* Brand Introduction & Vision */}
      <section className="bg-ivory py-20 text-charcoal sm:py-28 sh-topo-light">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-orange">
              Palghar Grounds
            </span>
            <h2 className="display-section font-extrabold text-charcoal">
              Step Onto Open Ground.
            </h2>
            <p className="text-base leading-relaxed text-olive/90">
              Most weekend plans near Mumbai mean crowded malls or long stays stuck indoors.
              Shambhala Adventures gives you an active alternative outdoors.
            </p>
            <p className="text-base leading-relaxed text-olive/80">
              Located near <strong className="font-semibold text-charcoal">{siteConfig.location.landmark}, {siteConfig.location.city}</strong>,
              we bring four hands-on activities together: Paintball Arena, Target Shooting,
              Archery, and Cricket Practice Machine, alongside a shaded Café &amp; Garden.
            </p>
            <div className="pt-2">
              <Link
                href="/adventures"
                className="inline-flex items-center gap-2 bg-charcoal px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-ivory hover:bg-orange hover:text-charcoal transition-colors"
              >
                Explore All Activities
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ImageMaskReveal>
              <div className="relative mx-auto aspect-[3/4] w-full max-w-[440px] overflow-hidden">
                <Image
                  src={mediaAssets.groupExperience.src}
                  alt={mediaAssets.groupExperience.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
            </ImageMaskReveal>
            <p className="mt-2.5 font-mono text-[11px] text-olive/65">
              {mediaAssets.groupExperience.caption}
            </p>
          </div>
        </div>
      </section>

      {/* Brand Identity Values */}
      <section className="bg-olive py-20 text-ivory sm:py-24 sh-topo-dark">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-orange">
              Brand Pillars
            </span>
            <h2 className="mt-3 display-section font-extrabold text-ivory">
              What Defines Shambhala.
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {coreValues.map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="border border-sand/20 bg-olive-deep p-7">
                  <Icon className="h-6 w-6 text-orange" />
                  <h3 className="mt-5 font-display text-2xl font-bold uppercase text-ivory">
                    {val.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ivory/75">
                    {val.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
