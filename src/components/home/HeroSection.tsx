"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  useIsMobileOrCoarse,
  usePrefersReducedMotion,
} from "@/components/motion/GsapEngine";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HERO_SLIDES = [
  {
    src: "/images/archery-range.jpg",
    alt: "Archer aiming a recurve bow toward outdoor straw targets at Shambhala Adventures",
    label: "Archery Range",
  },
  {
    src: "/images/paintball-arena.jpg",
    alt: "Players competing in the outdoor paintball arena in Palghar",
    label: "Paintball Arena",
  },
  {
    src: "/images/target-shooting.jpg",
    alt: "Supervised outdoor target shooting lane at Shambhala Adventures",
    label: "Target Shooting",
  },
  {
    src: "/images/cricket-practice.jpg",
    alt: "Outdoor cricket practice net with automated bowling machine",
    label: "Cricket Practice",
  },
  {
    src: "/images/cafe-garden.jpg",
    alt: "Open-air café and garden seating shaded by trees in Palghar",
    label: "Café & Garden",
  },
] as const;

const AUTOPLAY_INTERVAL_MS = 4500;

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const isMobileOrCoarse = useIsMobileOrCoarse();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isPaused]);

  const goToPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goToNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  useGSAP(
    () => {
      if (reducedMotion || !heroRef.current) return;

      gsap.fromTo(
        mediaWrapRef.current,
        { scale: 1.04, opacity: 0.85 },
        { scale: 1, opacity: 1, duration: 0.9, ease: "power2.out" }
      );

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.to(mediaWrapRef.current, {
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
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const start = touchStartRef.current;
        touchStartRef.current = null;
        const t = e.changedTouches[0];
        if (!start || !t) return;
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) goToNext();
          else goToPrev();
        }
      }}
      className="relative h-[100svh] min-h-[min(560px,100svh)] overflow-hidden bg-charcoal"
    >
      {/* Screen-reader / SEO H1 with zero visible overlay text */}
      <h1 className="sr-only">
        Shambhala Adventures — Outdoor Adventure Park in Palghar near Mumbai
      </h1>

      {/* Full-bleed Hero Image Carousel */}
      <div
        ref={mediaWrapRef}
        className="absolute inset-0 z-0 will-change-transform"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const nextIdx = (activeIndex + 1) % HERO_SLIDES.length;
          const prevIdx = (activeIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length;
          if (isMobileOrCoarse && !isActive && idx !== nextIdx && idx !== prevIdx) {
            return null;
          }
          return (
            <div
              key={slide.src}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "z-[1] opacity-100" : "z-0 opacity-0"
              }`}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={idx === 0}
                loading={idx === 0 ? undefined : "lazy"}
                decoding="async"
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          );
        })}
      </div>

      {/* Subtle top scrim so navbar reads cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-32 bg-gradient-to-b from-charcoal/55 to-transparent"
      />

      {/* Subtle film grain texture over hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] sh-noise"
      />

      {/* Carousel Prev / Next Controls (44px+ touch targets) */}
      <button
        type="button"
        onClick={goToPrev}
        aria-label="Previous hero image"
        className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/25 bg-charcoal/50 text-ivory backdrop-blur-sm transition hover:border-orange hover:bg-charcoal/80 sm:left-6 cursor-pointer"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={goToNext}
        aria-label="Next hero image"
        className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/25 bg-charcoal/50 text-ivory backdrop-blur-sm transition hover:border-orange hover:bg-charcoal/80 sm:right-6 cursor-pointer"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </section>
  );
}
