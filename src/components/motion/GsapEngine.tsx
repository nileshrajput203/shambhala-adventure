"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);
if (typeof window !== "undefined") {
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const subscribeReducedMotion = (callback: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};

const getReducedMotionSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const getServerReducedMotionSnapshot = () => false;

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );
}

const subscribeCoarseOrMobile = (callback: () => void) => {
  const mq = window.matchMedia("(max-width: 767px), (pointer: coarse)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};

const getCoarseOrMobileSnapshot = () =>
  window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

export function useIsMobileOrCoarse(): boolean {
  return useSyncExternalStore(
    subscribeCoarseOrMobile,
    getCoarseOrMobileSnapshot,
    getServerReducedMotionSnapshot
  );
}

export function SmoothScrolling({ children }: { children: React.ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();
  const pathname = usePathname();
  const isPopStateRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      isPopStateRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    document.body.style.overflow = "";
    if (window.location.hash) return;

    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      const rafId = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    const scrollTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    };

    scrollTop();
    const rafId = window.requestAnimationFrame(() => {
      scrollTop();
      ScrollTrigger.refresh();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [pathname, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;

    let refreshTimer = 0;
    let lastHeight = document.body.scrollHeight;

    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        if (ScrollTrigger.isScrolling()) {
          scheduleRefresh();
          return;
        }
        ScrollTrigger.refresh();
      }, 180);
    };

    scheduleRefresh();

    const ro = new ResizeObserver(() => {
      const nextHeight = document.body.scrollHeight;
      if (Math.abs(nextHeight - lastHeight) > 60) {
        lastHeight = nextHeight;
        scheduleRefresh();
      }
    });
    ro.observe(document.body);

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) scheduleRefresh();
      });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(refreshTimer);
      ro.disconnect();
    };
  }, [reducedMotion]);

  return <>{children}</>;
}

interface SplitTextRevealProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  delay?: number;
  stagger?: number;
  triggerOnScroll?: boolean;
}

/**
 * Word-masked vertical slide entrance powered by GSAP + ScrollTrigger.
 * Respects prefers-reduced-motion cleanly without layout shift.
 */
export function SplitTextReveal({
  text,
  as: Tag = "h2",
  className = "",
  delay = 0,
  stagger = 0.045,
  triggerOnScroll = true,
}: SplitTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const words = text.split(" ");

  useGSAP(
    () => {
      if (reducedMotion || !containerRef.current) return;
      const targets = containerRef.current.querySelectorAll("[data-split-word]");
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          delay,
          stagger,
          ease: "power4.out",
          clearProps: "transform",
          ...(triggerOnScroll
            ? {
                scrollTrigger: {
                  trigger: containerRef.current,
                  start: "top 88%",
                  once: true,
                },
              }
            : {}),
        }
      );
    },
    { scope: containerRef, dependencies: [reducedMotion, text] }
  );

  return (
    <div ref={containerRef}>
      <Tag className={className}>
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden align-top mr-[0.24em] last:mr-0"
          >
            <span data-split-word className="inline-block will-change-transform">
              {word}
            </span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

interface ImageMaskRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Editorial clip-path + subtle scale-out reveal on scroll.
 */
export function ImageMaskReveal({
  children,
  className = "",
  delay = 0,
}: ImageMaskRevealProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const isMobileOrCoarse = useIsMobileOrCoarse();

  useGSAP(
    () => {
      if (reducedMotion || !wrapperRef.current) return;

      if (isMobileOrCoarse) {
        gsap.fromTo(
          wrapperRef.current,
          { opacity: 0.25, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top 90%",
              once: true,
            },
          }
        );
        return;
      }

      gsap.fromTo(
        wrapperRef.current,
        { clipPath: "inset(10% 0% 10% 0%)", opacity: 0.2 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 1.05,
          delay,
          ease: "power3.out",
          clearProps: "clipPath",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 88%",
            once: true,
          },
        }
      );
    },
    { scope: wrapperRef, dependencies: [reducedMotion, isMobileOrCoarse] }
  );

  return (
    <div ref={wrapperRef} className={className}>
      {children}
    </div>
  );
}

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  distance?: number;
}

export function ParallaxFrame({
  children,
  className = "",
  distance = 36,
}: ParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !containerRef.current || !innerRef.current) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          innerRef.current,
          { y: -distance / 2 },
          {
            y: distance / 2,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [reducedMotion, distance] }
  );

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="h-full w-full scale-[1.08]">
        {children}
      </div>
    </div>
  );
}

interface MagneticButtonProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  strength?: number;
}

export function MagneticButton({
  children,
  className = "",
  strength = 0.25,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const el = ref.current;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      xTo(dx);
      yTo(dy);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion, strength]);

  return (
    <div ref={ref} className={`inline-block ${className}`} {...rest}>
      {children}
    </div>
  );
}

/**
 * Desktop-only tactical pill cursor that responds to [data-cursor="LABEL"].
 */
export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const el = cursorRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3.out" });
    let lastLabel: string | null = null;

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest("[data-cursor]");
      const cursorText = target?.getAttribute("data-cursor") ?? null;
      if (cursorText !== lastLabel) {
        lastLabel = cursorText;
        setLabel(cursorText);
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[90] hidden md:flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-orange px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-widest text-charcoal uppercase shadow-lg transition-opacity duration-200 ${
        label ? "opacity-100 scale-100" : "opacity-0 scale-75"
      }`}
    >
      {label ?? ""}
    </div>
  );
}
