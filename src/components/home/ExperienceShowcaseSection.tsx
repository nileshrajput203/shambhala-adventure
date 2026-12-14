"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { mediaAssets } from "@/config/media";
import { usePrefersReducedMotion } from "@/components/motion/GsapEngine";
import { OutdoorExperiencesLettraTitle } from "@/components/home/OutdoorExperiencesLettraTitle";
import { useComingSoonModal } from "@/components/ui/ComingSoonModalContext";
import { useOpeningStatus } from "@/components/ui/OpeningStatus";

interface ExperienceSlide {
  id: string;
  label: string;
  sarcasticPitch: string;
  src: string;
  alt: string;
  href: string;
}

const experienceSlides: ExperienceSlide[] = [
  {
    id: "paintball",
    label: "Paintball",
    sarcasticPitch: "5v5 tactical paintball through wooden bunkers — bring your squad and hold the line.",
    src: "/images/paintball-poster.jpg",
    alt: mediaAssets.paintballArena.alt,
    href: "/adventures/paintball",
  },
  {
    id: "target-shooting",
    label: "Target Shooting",
    sarcasticPitch: "Step up to the range, steady your breath, and test your precision under supervision.",
    src: "/images/target-shooting-poster.jpg",
    alt: mediaAssets.targetShooting.alt,
    href: "/adventures/target-shooting",
  },
  {
    id: "archery",
    label: "Archery",
    sarcasticPitch: "Draw, aim, and release open-air arrows beneath the Palghar tree canopy.",
    src: "/images/archery-poster.jpg",
    alt: mediaAssets.archeryRange.alt,
    href: "/adventures/archery",
  },
  {
    id: "cricket",
    label: "Cricket Net",
    sarcasticPitch: "Pad up inside the enclosed net and face consistent pace from the bowling machine.",
    src: "/images/cricket-poster.jpg",
    alt: mediaAssets.cricketPractice.alt,
    href: "/adventures/cricket",
  },
  {
    id: "cafe-garden",
    label: "Café & Garden",
    sarcasticPitch: "Cool off under shaded trees with cold drinks, snacks, and relaxed lawn seating.",
    src: "/images/cafe-garden-poster.jpg",
    alt: mediaAssets.cafeGarden.alt,
    href: "/cafe-garden",
  },
];

const TRIPLE_SLIDES = [
  ...experienceSlides,
  ...experienceSlides,
  ...experienceSlides,
];

const CRUISE_PX_PER_SEC = 68;
const HOVER_PX_PER_SEC = 14;

export function ExperienceShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const { openComingSoon } = useComingSoonModal();
  const opening = useOpeningStatus();
  const reducedMotion = usePrefersReducedMotion();

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstSlideRef = useRef<HTMLDivElement>(null);

  const isHoveringRef = useRef(false);
  const offsetRef = useRef(0);
  const speedRef = useRef(CRUISE_PX_PER_SEC);
  const snapTargetRef = useRef<number | null>(null);
  const metricsRef = useRef({ slideW: 0, gap: 0, viewportW: 0, loopW: 0 });
  const activeIdxRef = useRef(0);
  const cardsGridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hoveredCardRef = useRef<number | null>(null);

  const total = experienceSlides.length;
  const activeSlide = experienceSlides[activeIndex];

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const sampleSlide = firstSlideRef.current;
    if (!viewport || !track || !sampleSlide) return;

    const measure = () => {
      const slideW = sampleSlide.offsetWidth;
      const computedGap = parseFloat(window.getComputedStyle(track).gap || "0");
      const step = slideW + computedGap;
      const loopW = step * total;
      const viewportW = viewport.clientWidth;

      const prevLoopW = metricsRef.current.loopW;
      metricsRef.current = { slideW, gap: computedGap, viewportW, loopW };

      if (prevLoopW === 0 && loopW > 0) {
        offsetRef.current = loopW;
      } else if (prevLoopW > 0 && loopW > 0) {
        offsetRef.current = (offsetRef.current / prevLoopW) * loopW;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(sampleSlide);

    let rafId = 0;
    let lastTime = performance.now();
    let inView = false;

    const tick = (now: number) => {
      rafId = 0;
      if (!inView || document.hidden) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const { slideW, gap, viewportW, loopW } = metricsRef.current;
      const step = slideW + gap;

      if (loopW > 0 && step > 0) {
        if (snapTargetRef.current !== null) {
          const diff = snapTargetRef.current - offsetRef.current;
          if (Math.abs(diff) < 1) {
            offsetRef.current = snapTargetRef.current;
            snapTargetRef.current = null;
          } else {
            offsetRef.current += diff * Math.min(1, dt * 10);
          }
        } else {
          const targetSpeed = reducedMotion
            ? 0
            : isHoveringRef.current
              ? HOVER_PX_PER_SEC
              : CRUISE_PX_PER_SEC;
          speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 6);
          offsetRef.current += speedRef.current * dt;
        }

        // Normalize offset cleanly within middle copy [loopW, 2 * loopW)
        if (offsetRef.current >= loopW * 2) {
          offsetRef.current -= loopW;
          if (snapTargetRef.current !== null) snapTargetRef.current -= loopW;
        } else if (offsetRef.current < loopW) {
          offsetRef.current += loopW;
          if (snapTargetRef.current !== null) snapTargetRef.current += loopW;
        }

        const translateX = viewportW / 2 - slideW / 2 - offsetRef.current;
        track.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;

        const rawIdx = Math.round((offsetRef.current - loopW) / step);
        const centeredIdx = ((rawIdx % total) + total) % total;
        if (centeredIdx !== activeIdxRef.current) {
          activeIdxRef.current = centeredIdx;
          setActiveIndex(centeredIdx);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden && !rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(viewport);

    const onVisibility = () => {
      if (!document.hidden && inView && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Position initial frame immediately
    const { slideW, viewportW, loopW } = metricsRef.current;
    if (loopW > 0 && slideW > 0) {
      const translateX = viewportW / 2 - slideW / 2 - offsetRef.current;
      track.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedMotion, total]);

  const jumpToIndex = (targetIdx: number) => {
    const { slideW, gap, loopW } = metricsRef.current;
    const step = slideW + gap;
    if (loopW <= 0 || step <= 0) {
      setActiveIndex(targetIdx);
      return;
    }

    const baseTarget = loopW + targetIdx * step;
    const candidates = [baseTarget - loopW, baseTarget, baseTarget + loopW];
    let best = baseTarget;
    let bestDist = Infinity;
    for (const c of candidates) {
      const d = Math.abs(c - offsetRef.current);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    snapTargetRef.current = best;
    activeIdxRef.current = targetIdx;
    setActiveIndex(targetIdx);
  };

  const goPrev = () => jumpToIndex((activeIndex - 1 + total) % total);
  const goNext = () => jumpToIndex((activeIndex + 1) % total);

  // GSAP scroll-scrubbed staggered 3D card reveal as soon as you scroll into view
  useEffect(() => {
    if (reducedMotion) return;
    const grid = cardsGridRef.current;
    const cards = cardRefs.current.filter((el): el is HTMLButtonElement => el !== null);
    if (!grid || cards.length === 0) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        {
          y: 60,
          opacity: 0,
          scale: 0.88,
          rotateX: 16,
          rotateZ: (i: number) => (i - 2) * 3.2,
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          rotateX: 0,
          rotateZ: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: {
            trigger: grid,
            start: "top 98%",
            end: "top 55%",
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        }
      );
    }, grid);

    return () => ctx.revert();
  }, [reducedMotion]);

  // GSAP subtle spring lift on the active card
  useEffect(() => {
    if (reducedMotion) return;
    cardRefs.current.forEach((card, idx) => {
      if (!card || hoveredCardRef.current === idx) return;
      const isActive = idx === activeIndex;
      gsap.to(card, {
        y: isActive ? -5 : 0,
        scale: isActive ? 1.02 : 1,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
  }, [activeIndex, reducedMotion]);

  const handleCardPointerMove = (
    idx: number,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const card = cardRefs.current[idx];
    if (!card) return;
    hoveredCardRef.current = idx;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;

    gsap.to(card, {
      y: -9,
      scale: 1.035,
      rotateY: nx * 12,
      rotateX: -ny * 10,
      transformPerspective: 900,
      duration: 0.3,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleCardPointerLeave = (idx: number) => {
    if (reducedMotion) return;
    const card = cardRefs.current[idx];
    if (!card) return;
    if (hoveredCardRef.current === idx) hoveredCardRef.current = null;
    const isActive = idx === activeIndex;

    gsap.to(card, {
      y: isActive ? -5 : 0,
      scale: isActive ? 1.02 : 1,
      rotateY: 0,
      rotateX: 0,
      duration: 0.55,
      ease: "elastic.out(1, 0.55)",
      overwrite: "auto",
    });
  };

  return (
    <section
      id="experiences"
      aria-label="Outdoor Experiences"
      className="relative border-t border-olive/10 bg-ivory py-16 text-charcoal sm:py-20 lg:py-24 sh-topo-light"
    >
      {/* Minimal Centered Heading + Portrait Experience Cards */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <OutdoorExperiencesLettraTitle />
          <p className="mt-2.5 text-sm text-olive/75 sm:text-base">
            Paintball, shooting, archery, cricket &amp; garden café in Palghar.
          </p>
        </div>

        <div
          ref={cardsGridRef}
          className="mt-9 grid grid-cols-2 gap-3.5 sm:mt-11 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5 [perspective:900px]"
        >
          {experienceSlides.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => jumpToIndex(idx)}
                onPointerMove={(e) => handleCardPointerMove(idx, e)}
                onPointerLeave={() => handleCardPointerLeave(idx)}
                className={`group cursor-pointer text-center focus:outline-none will-change-transform ${
                  idx === experienceSlides.length - 1
                    ? "col-span-2 mx-auto w-[calc(50%-0.4375rem)] sm:col-span-1 sm:w-full"
                    : ""
                }`}
              >
                <div
                  className={`relative aspect-[3/4] w-full overflow-hidden rounded-xl border transition-all duration-300 ${
                    isActive
                      ? "border-orange ring-2 ring-orange/35 shadow-lg"
                      : "border-olive/15 shadow-sm group-hover:border-orange/60"
                  }`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 18vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <span
                  className={`mt-2.5 block text-sm font-semibold tracking-tight transition-colors sm:text-base ${
                    isActive
                      ? "text-orange"
                      : "text-charcoal/85 group-hover:text-orange"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Continuous Seamless Peek Carousel (Slows Smoothly on Hover) */}
      <div
        ref={viewportRef}
        onMouseEnter={() => {
          isHoveringRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveringRef.current = false;
        }}
        className="relative mt-12 w-full overflow-hidden py-2 sm:mt-14 [--slide-w:82vw] [--gap:12px] sm:[--slide-w:74vw] sm:[--gap:18px] lg:[--slide-w:min(68vw,1040px)] lg:[--gap:24px]"
      >
        <div
          ref={trackRef}
          className="flex items-center gap-[var(--gap)] will-change-transform"
        >
          {TRIPLE_SLIDES.map((slide, i) => {
            const logicalIdx = i % total;
            const isCurrent = logicalIdx === activeIndex;
            return (
              <div
                key={`${slide.id}-${i}`}
                ref={i === 0 ? firstSlideRef : undefined}
                className={`relative aspect-[4/5] max-h-[540px] w-[var(--slide-w)] shrink-0 overflow-hidden rounded-2xl bg-charcoal transition-[opacity,box-shadow] duration-500 sm:aspect-[16/9] ${
                  isCurrent
                    ? "opacity-100 shadow-2xl"
                    : "opacity-80"
                }`}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  sizes="(max-width: 640px) 84vw, 72vw"
                  className="object-cover opacity-35 scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-charcoal/55 bg-gradient-to-t from-charcoal/95 via-charcoal/65 to-charcoal/55"
                />

                {/* Centered Editorial Staging Typography (No Box Background) */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-12 pb-14 text-center sm:px-6 sm:pb-14">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-orange drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-xs sm:tracking-[0.26em]">
                    {opening.isOpen
                      ? "Now Open · Palghar Grounds"
                      : `Opening ${opening.dateLabel} · Palghar`}
                  </span>
                  <p className="mt-2.5 max-w-2xl font-display text-2xl font-extrabold uppercase leading-[0.98] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.6)] sm:text-5xl lg:text-[3.5rem]">
                    {slide.sarcasticPitch}
                  </p>
                </div>

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:gap-4 sm:p-8">
                  <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] sm:text-4xl">
                    {slide.label}
                  </h3>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        openComingSoon({
                          activity: slide.label,
                          source: `experience_carousel_${slide.id}`,
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-1.5 bg-orange px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal transition-colors hover:bg-orange-bright sm:min-h-0 cursor-pointer"
                    >
                      Enquire
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <Link
                      href={slide.href}
                      aria-label={`Explore ${slide.label}`}
                      className="hidden sm:inline-flex h-9 w-9 items-center justify-center border border-ivory/35 bg-charcoal/80 text-ivory transition-colors hover:border-orange hover:text-orange"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Left / Right Carousel Controls */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous experience"
          className="absolute left-2.5 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-charcoal/90 text-ivory shadow-lg transition-colors hover:bg-orange hover:text-charcoal sm:left-6 sm:h-12 sm:w-12 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next experience"
          className="absolute right-2.5 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-charcoal/90 text-ivory shadow-lg transition-colors hover:bg-orange hover:text-charcoal sm:right-6 sm:h-12 sm:w-12 cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Minimal Dots Indicator */}
      <div className="mt-5 flex items-center justify-center gap-2" aria-label={`Showing ${activeSlide.label}`}>
        {experienceSlides.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Show ${item.label}`}
            onClick={() => jumpToIndex(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === activeIndex ? "w-7 bg-orange" : "w-2 bg-olive/25 hover:bg-olive/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
