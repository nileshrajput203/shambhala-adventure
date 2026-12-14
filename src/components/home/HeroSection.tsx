"use client";

import React, { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroVideoConfig } from "@/config/media";
import { usePrefersReducedMotion } from "@/components/motion/GsapEngine";
import { AutoPlayVideo } from "@/components/ui/AutoPlayVideo";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !heroRef.current) return;

      gsap.fromTo(
        videoWrapRef.current,
        { scale: 1.04, opacity: 0.85 },
        { scale: 1, opacity: 1, duration: 0.9, ease: "power2.out" }
      );

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.to(videoWrapRef.current, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={heroRef}
      aria-label="Shambhala Adventures Hero"
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-charcoal"
    >
      {/* Screen-reader / SEO H1 with zero visible overlay text */}
      <h1 className="sr-only">
        Shambhala Adventures — Outdoor Adventure Park in Palghar near Mumbai
      </h1>

      {/* Full-bleed Hero Video */}
      <div
        ref={videoWrapRef}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <AutoPlayVideo
          src={heroVideoConfig.src}
          poster={heroVideoConfig.poster}
          preload="metadata"
          ariaLabel="Shambhala Adventures outdoor arenas preview"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Subtle dot texture over hero (avoids full-viewport SVG turbulence over video) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] sh-grain opacity-40"
      />
    </section>
  );
}
