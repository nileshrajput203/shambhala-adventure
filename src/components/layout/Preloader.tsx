"use client";

import React, { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ShambhalaLogo } from "@/components/brand/ShambhalaLogo";
import { usePrefersReducedMotion } from "@/components/motion/GsapEngine";

gsap.registerPlugin(useGSAP);

export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const statusTextRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (done || !rootRef.current) return;

      try {
        if (window.sessionStorage.getItem("shambhala_seen_preloader") === "1") {
          setDone(true);
          return;
        }
        window.sessionStorage.setItem("shambhala_seen_preloader", "1");
      } catch {
        // Ignore storage errors in private contexts
      }

      if (reducedMotion) {
        gsap.set("[data-hud], [data-bracket]", { opacity: 1 });
        gsap.set("[data-logo-reveal]", { clipPath: "inset(0 0% 0 0)" });
        gsap.set("[data-bar-fill]", { scaleX: 1 });
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.2,
          delay: 0.1,
          ease: "power2.out",
          onComplete: () => setDone(true),
        });
        return;
      }

      const counter = { val: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
        },
      });

      // 1. Corner brackets snap into rigid frame
      tl.fromTo(
        "[data-bracket]",
        { scale: 1.25, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.16,
          stagger: 0.02,
          ease: "power4.out",
        }
      )
        // 2. HUD header & rigid track lock in
        .fromTo(
          "[data-hud]",
          { y: 6, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.14, ease: "power3.out" },
          "-=0.1"
        )
        // 3. Fast left-to-right shutter reveal on ShambhalaLogo + progress ramp
        .fromTo(
          "[data-logo-reveal]",
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.42, ease: "power3.inOut" },
          "-=0.08"
        )
        .fromTo(
          "[data-bar-fill]",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.45, ease: "power2.inOut" },
          "<"
        )
        .to(
          counter,
          {
            val: 100,
            duration: 0.45,
            ease: "power2.inOut",
            onUpdate: () => {
              const pct = Math.round(counter.val);
              if (progressTextRef.current) {
                progressTextRef.current.textContent = `${String(pct).padStart(3, "0")}%`;
              }
              if (statusTextRef.current) {
                statusTextRef.current.textContent =
                  pct < 38
                    ? "SECURING ARENAS"
                    : pct < 78
                      ? "CALIBRATING RANGE"
                      : "ARENA READY";
              }
            },
          },
          "<"
        )
        // 4. Center orange seam flash
        .to("[data-seam]", {
          scaleX: 1,
          opacity: 1,
          duration: 0.1,
          ease: "power4.out",
        })
        // 5. Center HUD snaps off before blast doors split apart
        .to(
          "[data-center-stage]",
          {
            opacity: 0,
            scale: 0.97,
            duration: 0.1,
            ease: "power3.in",
          },
          "+=0.04"
        )
        .to(
          "[data-bracket]",
          {
            opacity: 0,
            duration: 0.1,
            ease: "power2.in",
          },
          "<"
        )
        // 6. Solid charcoal top & bottom shutters split open
        .set(rootRef.current, { pointerEvents: "none" })
        .to("[data-shutter-top]", {
          yPercent: -102,
          duration: 0.36,
          ease: "power4.inOut",
        })
        .to(
          "[data-shutter-bottom]",
          {
            yPercent: 102,
            duration: 0.36,
            ease: "power4.inOut",
          },
          "<"
        )
        .to(
          "[data-seam]",
          {
            opacity: 0,
            duration: 0.12,
            ease: "power2.out",
          },
          "<0.05"
        );
    },
    { scope: rootRef, dependencies: [reducedMotion] }
  );

  if (done) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden select-none"
    >
      {/* Top & Bottom Solid Blast Shutters */}
      <div
        data-shutter-top
        className="absolute inset-x-0 top-0 h-1/2 border-b border-sand/15 bg-charcoal sh-tactical-grid"
      />
      <div
        data-shutter-bottom
        className="absolute inset-x-0 bottom-0 h-1/2 border-t border-sand/15 bg-charcoal sh-tactical-grid"
      />

      {/* Crisp center orange ignition seam */}
      <div
        data-seam
        className="absolute inset-x-0 top-1/2 z-10 h-[2px] -translate-y-1/2 scale-x-0 bg-orange opacity-0"
      />

      {/* Rigid Corner Tactical Reticles */}
      <span
        data-bracket
        className="pointer-events-none absolute top-5 left-5 z-20 h-6 w-6 border-t-2 border-l-2 border-orange opacity-0 sm:top-8 sm:left-8 sm:h-8 sm:w-8"
      />
      <span
        data-bracket
        className="pointer-events-none absolute top-5 right-5 z-20 h-6 w-6 border-t-2 border-r-2 border-orange opacity-0 sm:top-8 sm:right-8 sm:h-8 sm:w-8"
      />
      <span
        data-bracket
        className="pointer-events-none absolute bottom-5 left-5 z-20 h-6 w-6 border-b-2 border-l-2 border-sand/50 opacity-0 sm:bottom-8 sm:left-8 sm:h-8 sm:w-8"
      />
      <span
        data-bracket
        className="pointer-events-none absolute bottom-5 right-5 z-20 h-6 w-6 border-b-2 border-r-2 border-sand/50 opacity-0 sm:bottom-8 sm:right-8 sm:h-8 sm:w-8"
      />

      {/* Rigid Center Lock-On Frame */}
      <div
        data-center-stage
        className="relative z-20 w-[min(90vw,480px)] border border-sand/20 bg-charcoal-card/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-8"
      >
        {/* Top HUD strip */}
        <div
          data-hud
          className="flex items-center justify-between border-b border-sand/15 pb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-sand/75 opacity-0"
        >
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 bg-orange" />
            PALGHAR · SECTOR 01
          </span>
          <span ref={statusTextRef} className="text-orange">
            SECURING ARENAS
          </span>
        </div>

        {/* Official Shambhala Logo Reveal */}
        <div className="my-7 flex items-center justify-center sm:my-9">
          <div
            data-logo-reveal
            className="px-1"
            style={{ clipPath: "inset(0 100% 0 0)" }}
          >
            <ShambhalaLogo
              variant="ivory"
              className="h-8 w-auto sm:h-11 md:h-12"
            />
          </div>
        </div>

        {/* Rigid Precision Progress Bar & Telemetry */}
        <div data-hud className="space-y-2.5 opacity-0">
          <div className="h-[3px] w-full overflow-hidden bg-sand/15">
            <div
              data-bar-fill
              className="h-full w-full origin-left scale-x-0 bg-orange"
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
            <span className="text-ivory/55">PAINTBALL · ARCHERY · RANGE</span>
            <span ref={progressTextRef} className="text-ivory tabular-nums">
              000%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
