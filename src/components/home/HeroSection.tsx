"use client";

import React, { useRef } from "react";
import Image from "next/image";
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
      className="relative h-[100svh] min-h-[min(560px,100svh)] overflow-hidden bg-charcoal"
    >
      {/* Screen-reader / SEO H1 with zero visible overlay text */}
      <h1 className="sr-only">
        Shambhala Adventures — Outdoor Adventure Park in Palghar near Mumbai
      </h1>

      {/* Full-bleed Hero Instant-Paint Backdrop + Video */}
      <div
        ref={videoWrapRef}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <Image
          src={heroVideoConfig.poster}
          alt="Shambhala Adventures outdoor arenas preview"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <AutoPlayVideo
          webmSrc={heroVideoConfig.webmSrc}
          src={heroVideoConfig.src}
          poster={heroVideoConfig.poster}
          preload="auto"
          fadeInOnReady
          ariaLabel="Shambhala Adventures outdoor arenas preview"
          className="relative z-[1] h-full w-full object-cover object-center"
        />
      </div>

      {/* Subtle film grain texture over hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] sh-noise"
      />
    </section>
  );
}
