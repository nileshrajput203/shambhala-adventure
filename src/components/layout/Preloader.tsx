"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShambhalaLogo } from "@/components/brand/ShambhalaLogo";
import { usePrefersReducedMotion } from "@/components/motion/GsapEngine";

gsap.registerPlugin(ScrollTrigger);

type Stage = "loading" | "splitting" | "done";

const LOAD_DURATION_MS = 650;
const SPLIT_DURATION_MS = 380;
const SAFETY_SPLIT_MS = 2200;

export function Preloader() {
  const barRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const statusTextRef = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(false);
  const [stage, setStage] = useState<Stage>("loading");
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (doneRef.current) return;

    try {
      if (window.localStorage.getItem("sh_visited_v1") === "1") {
        doneRef.current = true;
        setStage("done");
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let rafId = 0;
    let splitTimer = 0;
    let safetyTimer = 0;
    let hardFallbackTimer = 0;
    let splittingStarted = false;
    let finished = false;

    const completePreloader = () => {
      if (finished) return;
      finished = true;
      doneRef.current = true;
      try {
        window.localStorage.setItem("sh_visited_v1", "1");
      } catch {
        // Ignore storage access errors
      }
      document.body.style.overflow = prevOverflow;
      setStage("done");
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    const startSplit = () => {
      if (finished || splittingStarted) return;
      splittingStarted = true;
      if (barRef.current) {
        barRef.current.style.transform = "scaleX(1)";
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = "100%";
      }
      if (statusTextRef.current) {
        statusTextRef.current.textContent = "ARENA READY";
      }
      setStage("splitting");
      splitTimer = window.setTimeout(completePreloader, SPLIT_DURATION_MS);
    };

    if (reducedMotion) {
      splitTimer = window.setTimeout(() => {
        startSplit();
      }, 150);
    } else {
      let elapsed = 0;
      let lastTime = 0;

      const tick = (now: number) => {
        if (finished) return;
        if (lastTime === 0) {
          lastTime = now;
        }
        // Cap frame delta so initial hydration pauses never skip 000% -> 100% in one jump
        const dt = Math.min(50, Math.max(0, now - lastTime));
        lastTime = now;
        elapsed = Math.min(LOAD_DURATION_MS, elapsed + dt);

        const raw = elapsed / LOAD_DURATION_MS;
        // Smooth easeOutCubic progression
        const eased = 1 - Math.pow(1 - raw, 3);
        const pct = Math.min(100, Math.round(eased * 100));

        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${eased.toFixed(4)})`;
        }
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

        if (elapsed >= LOAD_DURATION_MS) {
          startSplit();
          return;
        }
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    }

    safetyTimer = window.setTimeout(startSplit, SAFETY_SPLIT_MS);
    hardFallbackTimer = window.setTimeout(
      completePreloader,
      SAFETY_SPLIT_MS + SPLIT_DURATION_MS + 300
    );

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(splitTimer);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(hardFallbackTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [reducedMotion]);

  if (stage === "done") return null;

  const isSplitting = stage === "splitting";

  return (
    <div
      data-sh-preloader
      aria-hidden="true"
      className={`fixed inset-0 z-[200] flex items-center justify-center overflow-hidden select-none ${
        isSplitting ? "pointer-events-none" : ""
      }`}
    >
      {/* Top & Bottom Solid Blast Shutters */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 border-b border-sand/15 bg-charcoal sh-tactical-grid transition-transform duration-[620ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform"
        style={{
          transform: isSplitting
            ? "translate3d(0, -102%, 0)"
            : "translate3d(0, 0, 0)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 border-t border-sand/15 bg-charcoal sh-tactical-grid transition-transform duration-[620ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform"
        style={{
          transform: isSplitting
            ? "translate3d(0, 102%, 0)"
            : "translate3d(0, 0, 0)",
        }}
      />

      {/* Crisp center orange ignition seam */}
      <div
        className="absolute inset-x-0 top-1/2 z-10 h-[2px] bg-orange transition-all duration-300 ease-out"
        style={{
          transform: isSplitting
            ? "translateY(-50%) scaleX(1)"
            : "translateY(-50%) scaleX(0)",
          opacity: isSplitting ? 0 : 0.9,
        }}
      />

      {/* Rigid Corner Tactical Reticles */}
      <span
        className={`pointer-events-none absolute top-5 left-5 z-20 h-6 w-6 border-t-2 border-l-2 border-orange transition-opacity duration-200 sm:top-8 sm:left-8 sm:h-8 sm:w-8 ${
          isSplitting ? "opacity-0" : "opacity-100"
        }`}
      />
      <span
        className={`pointer-events-none absolute top-5 right-5 z-20 h-6 w-6 border-t-2 border-r-2 border-orange transition-opacity duration-200 sm:top-8 sm:right-8 sm:h-8 sm:w-8 ${
          isSplitting ? "opacity-0" : "opacity-100"
        }`}
      />
      <span
        className={`pointer-events-none absolute bottom-5 left-5 z-20 h-6 w-6 border-b-2 border-l-2 border-sand/50 transition-opacity duration-200 sm:bottom-8 sm:left-8 sm:h-8 sm:w-8 ${
          isSplitting ? "opacity-0" : "opacity-100"
        }`}
      />
      <span
        className={`pointer-events-none absolute bottom-5 right-5 z-20 h-6 w-6 border-b-2 border-r-2 border-sand/50 transition-opacity duration-200 sm:bottom-8 sm:right-8 sm:h-8 sm:w-8 ${
          isSplitting ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Rigid Center Lock-On Frame (visible immediately on first paint) */}
      <div
        className={`relative z-20 w-[min(90vw,480px)] border border-sand/20 bg-charcoal-card/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] transition-all duration-200 sm:p-8 ${
          isSplitting ? "scale-[0.97] opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {/* Top HUD strip */}
        <div className="flex items-center justify-between gap-2 border-b border-sand/15 pb-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-sand/75 sm:text-[10px] sm:tracking-[0.2em]">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap sm:gap-2">
            <span className="h-2 w-2 shrink-0 bg-orange" />
            PALGHAR · SECTOR 01
          </span>
          <span ref={statusTextRef} className="whitespace-nowrap text-orange">
            SECURING ARENAS
          </span>
        </div>

        {/* Official Shambhala Logo */}
        <div className="my-7 flex items-center justify-center sm:my-9">
          <div className="px-1">
            <ShambhalaLogo
              variant="ivory"
              className="h-8 w-auto sm:h-11 md:h-12"
            />
          </div>
        </div>

        {/* Rigid Precision Progress Bar & Telemetry */}
        <div className="space-y-2.5">
          <div className="h-[3px] w-full overflow-hidden bg-sand/15">
            <div
              ref={barRef}
              className="h-full w-full origin-left bg-orange will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] sm:text-[11px] sm:tracking-[0.18em]">
            <span className="whitespace-nowrap text-ivory/55">PAINTBALL · ARCHERY · RANGE</span>
            <span ref={progressTextRef} className="text-ivory tabular-nums">
              000%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
