"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { mediaAssets } from "@/config/media";
import {
  useIsMobileOrCoarse,
  usePrefersReducedMotion,
} from "@/components/motion/GsapEngine";
import { useIsLowPowerDevice } from "@/lib/deviceTier";
import { OutdoorExperiencesLettraTitle } from "@/components/home/OutdoorExperiencesLettraTitle";
import { useComingSoonModal } from "@/components/ui/ComingSoonModalContext";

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
    sarcasticPitch: "Blurred on purpose. Show up, take a hit—maybe you'll earn a spot in this frame.",
    src: "/images/paintball-poster.jpg",
    alt: mediaAssets.paintballArena.alt,
    href: "/adventures/paintball",
  },
  {
    id: "target-shooting",
    label: "Target Shooting",
    sarcasticPitch: "No spoilers behind this blur. Pull the trigger in person if you think you make the cut.",
    src: "/images/target-shooting-poster.jpg",
    alt: mediaAssets.targetShooting.alt,
    href: "/adventures/target-shooting",
  },
  {
    id: "archery",
    label: "Archery",
    sarcasticPitch: "Stop squinting at the blur. Step up to the line and prove you belong in this shot.",
    src: "/images/archery-poster.jpg",
    alt: mediaAssets.archeryRange.alt,
    href: "/adventures/archery",
  },
  {
    id: "cricket",
    label: "Cricket Net",
    sarcasticPitch: "Nothing to see here yet. Pad up in person and see if you even survive this frame.",
    src: "/images/cricket-poster.png",
    alt: mediaAssets.cricketPractice.alt,
    href: "/adventures/cricket",
  },
  {
    id: "cafe-garden",
    label: "Café & Garden",
    sarcasticPitch: "Yes, we hid the view. Show up first—only the bold ones make it onto this wall.",
    src: "/images/cafe-garden-poster.png",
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
  const reducedMotion = usePrefersReducedMotion();
  const isMobileOrCoarse = useIsMobileOrCoarse();
  const lowPower = useIsLowPowerDevice();
  const useNativeCarousel = isMobileOrCoarse || lowPower;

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
  const stripTouchedUntilRef = useRef(0);

  const total = experienceSlides.length;
  const activeSlide = experienceSlides[activeIndex];

  useEffect(() => {
    if (useNativeCarousel) {
      if (trackRef.current) trackRef.current.style.transform = "";
      if (viewportRef.current) viewportRef.current.scrollLeft = 0;
      return;
    }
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

    const wake = () => {
      if (inView && !document.hidden && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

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
          const targetSpeed =
            reducedMotion || lowPower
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
        wake();
      },
      { rootMargin: "120px" }
    );
    io.observe(viewport);
    document.addEventListener("visibilitychange", wake);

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
      document.removeEventListener("visibilitychange", wake);
    };
  }, [reducedMotion, lowPower, useNativeCarousel, total]);

  const jumpToIndex = (targetIdx: number) => {
    if (useNativeCarousel) {
      setActiveIndex(targetIdx);
      const track = trackRef.current;
      const targetEl = track?.children[targetIdx] as HTMLElement | undefined;
      targetEl?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
      return;
    }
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

  // GSAP subtle entrance on desktop; on mobile keep cards immediately visible (opacity: 1)
  useEffect(() => {
    if (reducedMotion || useNativeCarousel) return;
    const grid = cardsGridRef.current;
    const cards = cardRefs.current.filter((el): el is HTMLButtonElement => el !== null);
    if (!grid || cards.length === 0) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        {
          y: 28,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: grid,
            start: "top 90%",
            once: true,
          },
        }
      );
    }, grid);

    return () => ctx.revert();
  }, [reducedMotion, useNativeCarousel]);

  // GSAP subtle spring lift on the active card + auto-center mobile card strip in sync
  useEffect(() => {
    const grid = cardsGridRef.current;
    if (
      grid &&
      grid.scrollWidth > grid.clientWidth + 4 &&
      performance.now() > stripTouchedUntilRef.current
    ) {
      const activeCard = cardRefs.current[activeIndex];
      if (activeCard) {
        const targetLeft =
          activeCard.offsetLeft - grid.clientWidth / 2 + activeCard.offsetWidth / 2;
        grid.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    }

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
          onPointerDown={() => {
            stripTouchedUntilRef.current = performance.now() + 2500;
          }}
          onTouchStart={() => {
            stripTouchedUntilRef.current = performance.now() + 2500;
          }}
          className="mt-9 flex gap-3 overflow-x-auto snap-x snap-mandatory px-1 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-11 sm:grid sm:grid-cols-5 sm:gap-3.5 sm:overflow-visible sm:px-0 sm:py-0 lg:gap-5 [perspective:900px]"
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
                className="group w-[44vw] shrink-0 snap-center cursor-pointer text-center focus:outline-none will-change-transform sm:w-full"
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

      {/* Continuous Seamless Peek Carousel on Desktop / Lightweight 5-Slide Snap Carousel on Mobile */}
      <div className="relative mt-12 w-full sm:mt-14">
        <div
          ref={viewportRef}
          onMouseEnter={() => {
            isHoveringRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveringRef.current = false;
          }}
          onScroll={() => {
            if (!useNativeCarousel || !viewportRef.current || !firstSlideRef.current) return;
            const vp = viewportRef.current;
            const slideW = firstSlideRef.current.offsetWidth + 12;
            if (slideW > 0) {
              const idx = Math.min(total - 1, Math.max(0, Math.round(vp.scrollLeft / slideW)));
              if (idx !== activeIdxRef.current) {
                activeIdxRef.current = idx;
                setActiveIndex(idx);
              }
            }
          }}
          className={`w-full py-2 [--slide-w:84vw] [--gap:12px] sm:[--slide-w:74vw] sm:[--gap:18px] lg:[--slide-w:min(68vw,1040px)] lg:[--gap:24px] ${
            useNativeCarousel
              ? "overflow-x-auto snap-x snap-mandatory px-[8vw] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              : "overflow-hidden"
          }`}
        >
          <div
            ref={trackRef}
            className={`flex w-max items-center gap-[var(--gap)] ${
              useNativeCarousel ? "" : "will-change-transform"
            }`}
          >
          {(useNativeCarousel ? experienceSlides : TRIPLE_SLIDES).map((slide, i) => {
            const logicalIdx = i % total;
            const isCurrent = logicalIdx === activeIndex;
            return (
              <div
                key={`${slide.id}-${i}`}
                ref={i === 0 ? firstSlideRef : undefined}
                className={`relative aspect-[4/3] max-h-[min(540px,72svh)] w-[var(--slide-w)] shrink-0 overflow-hidden rounded-2xl bg-charcoal transition-[opacity,box-shadow] duration-500 sm:aspect-[16/9] ${
                  useNativeCarousel ? "snap-center " : ""
                }${
                  isCurrent
                    ? "opacity-100 shadow-2xl"
                    : "opacity-80"
                }`}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  decoding="async"
                  sizes="(max-width: 640px) 84vw, 72vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-charcoal/70 bg-gradient-to-t from-charcoal/95 via-charcoal/60 to-charcoal/45"
                />

                {/* Centered Editorial Staging Typography (No Box Background) */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 pb-11 text-center sm:px-16 sm:pb-16 lg:px-20">
                  <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-orange drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-xs sm:tracking-[0.26em]">
                    &ldquo;Coming Soon,&rdquo; &middot; Still In Staging
                  </span>
                  <p className="mt-1.5 max-w-2xl font-display text-lg font-extrabold uppercase leading-[1.04] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.6)] sm:mt-2.5 sm:text-3xl md:text-4xl xl:text-[3.25rem]">
                    {slide.sarcasticPitch}
                  </p>
                </div>

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:gap-4 sm:p-8">
                  <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] sm:text-4xl">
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
                      className="inline-flex h-10 w-10 items-center justify-center border border-ivory/35 bg-charcoal/65 text-ivory backdrop-blur-sm transition-colors hover:border-orange hover:text-orange sm:h-9 sm:w-9"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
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
