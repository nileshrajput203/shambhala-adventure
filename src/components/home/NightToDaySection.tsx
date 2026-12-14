"use client";

import React, { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MapPin, Navigation } from "lucide-react";
import { DEFAULT_GOOGLE_MAPS_URL, siteConfig } from "@/config/site";
import { useIsMobileOrCoarse, usePrefersReducedMotion } from "@/components/motion/GsapEngine";
import { OpeningStatusBadge } from "@/components/ui/OpeningStatus";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STARS = [
  { cx: 120, cy: 95, r: 1.8, o: 0.85 },
  { cx: 245, cy: 165, r: 1.2, o: 0.6 },
  { cx: 380, cy: 70, r: 2.0, o: 0.9 },
  { cx: 510, cy: 140, r: 1.4, o: 0.7 },
  { cx: 640, cy: 65, r: 1.7, o: 0.85 },
  { cx: 790, cy: 130, r: 1.3, o: 0.65 },
  { cx: 930, cy: 80, r: 2.1, o: 0.95 },
  { cx: 1080, cy: 155, r: 1.5, o: 0.75 },
  { cx: 1210, cy: 90, r: 1.8, o: 0.85 },
  { cx: 1340, cy: 145, r: 1.3, o: 0.6 },
  { cx: 185, cy: 235, r: 1.2, o: 0.5 },
  { cx: 455, cy: 215, r: 1.5, o: 0.65 },
  { cx: 715, cy: 205, r: 1.2, o: 0.55 },
  { cx: 1010, cy: 225, r: 1.6, o: 0.7 },
  { cx: 1290, cy: 220, r: 1.4, o: 0.6 },
];

const MAPS_URL = siteConfig.location.mapsUrl ?? DEFAULT_GOOGLE_MAPS_URL;

// #region procedural-paper-tear
type Flap = {
  at: number;
  span: number;
  len: number;
  skew: number;
  dir: number;
  jag: number[];
};

type EdgeTear = {
  ys: number[];
  rim: number[];
  lag: number[];
  flaps: Flap[];
};

const RIDGE_N = 84;
const CLOSED_Y = 0.5;
const FLAPS_PER_EDGE = 6;

const clamp01 = (v: number) =>
  Number.isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0;

function rng(seed: number) {
  let a = (Number.isFinite(seed) ? Math.floor(seed) : 0) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const XS: number[] = (() => {
  const r = rng(911);
  const out: number[] = [];
  for (let i = 0; i < RIDGE_N; i++) {
    const u = i / (RIDGE_N - 1);
    const j = i > 0 && i < RIDGE_N - 1 ? (r() - 0.5) * (0.8 / RIDGE_N) : 0;
    out.push(-0.02 + u * 1.04 + j);
  }
  return out;
})();

function makeEdgeTear(seed: number, side: "top" | "bottom"): EdgeTear {
  const r = rng(seed);
  const ph = [r() * 6.283, r() * 6.283, r() * 6.283];
  const ys: number[] = [];
  const rim: number[] = [];
  const lag: number[] = [];

  for (let i = 0; i < RIDGE_N; i++) {
    const x = XS[i];
    const d = Math.min(1, Math.abs(x - 0.5) * 2);
    const wander =
      (0.018 * Math.sin(x * 8 + ph[0]) +
        0.014 * Math.sin(x * 17 + ph[1]) +
        0.008 * Math.sin(x * 33 + ph[2])) *
      (0.45 + 0.55 * d);
    const spike = r() < 0.18 ? 2.4 : 1;
    const jag = (r() - 0.5) * 0.02 * spike;

    if (side === "top") {
      // Arches open high in the middle (0.16) and stays lower at outer edges (0.37)
      const arch = 0.16 + 0.21 * Math.pow(d, 1.3);
      ys.push(Math.min(0.43, Math.max(0.11, arch + wander + jag)));
    } else {
      // Mirrors downward in the middle (0.85) and higher toward edges (0.64)
      const arch = 0.85 - 0.21 * Math.pow(d, 1.3);
      ys.push(Math.max(0.58, Math.min(0.9, arch - wander + jag)));
    }

    rim.push(1.4 + r() * 3.8);
    // Rips outwards from the center punch (d = 0 -> lag 0, d = 1 -> lag 0.42)
    lag.push(
      Math.min(0.46, d * 0.4 + 0.02 + 0.022 * Math.sin(x * 23 + ph[1]) + r() * 0.014)
    );
  }

  const slots = [0.06, 0.2, 0.35, 0.65, 0.8, 0.94];
  const curlTowardSheet = r() < 0.5 ? [1, 4] : [2, 3];
  const flaps: Flap[] = slots.map((slot, k) => {
    const x = slot + (r() - 0.5) * 0.04;
    const span = 3 + Math.floor(r() * 5);
    const at = Math.max(0, Math.min(RIDGE_N - 1 - span, Math.round(x * (RIDGE_N - 1))));
    // Most flaps curl back onto the paper sheet (up on top edge, down on bottom edge),
    // with two curling slightly into the torn opening for tactile 3D relief
    const intoBreach = curlTowardSheet.includes(k);
    const dir =
      side === "top" ? (intoBreach ? 1 : -1) : intoBreach ? -1 : 1;
    const outer = k === 0 || k === slots.length - 1;
    const len = intoBreach
      ? 0.026 + r() * 0.022
      : outer
        ? 0.075 + r() * 0.038
        : 0.042 + r() * 0.044;
    return {
      at,
      span,
      len,
      skew: (r() - 0.5) * 1.05,
      dir,
      jag: [r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5],
    };
  });

  return { ys, rim, lag, flaps };
}

function easeTear(t: number) {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  const c1 = 0.85;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

const n1 = (v: number) => Math.round(v * 10) / 10;

function flapPoly(
  ys: number[],
  f: Flap,
  W: number,
  H: number,
  open: number
) {
  const b = Math.min(ys.length - 1, f.at + f.span);
  const top: number[][] = [];
  for (let k = f.at; k <= b; k++) {
    top.push([XS[k] * W, ys[k] * H]);
  }
  const A = top[0];
  const B = top[top.length - 1];
  const mx = (A[0] + B[0]) / 2;
  const my = (A[1] + B[1]) / 2;
  const L = f.len * H * Math.max(0, open);
  const tip = [mx + f.skew * L, my + f.dir * L];
  const side = (P: number[], Q: number[], j0: number, j1: number) => {
    const dx = Q[0] - P[0];
    const dy = Q[1] - P[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    return [
      [P[0] + dx / 3 + nx * j0 * 0.22 * L, P[1] + dy / 3 + ny * j0 * 0.22 * L],
      [
        P[0] + (dx * 2) / 3 + nx * j1 * 0.22 * L,
        P[1] + (dy * 2) / 3 + ny * j1 * 0.22 * L,
      ],
    ];
  };
  return [
    ...top,
    ...side(B, tip, f.jag[0], f.jag[1]),
    tip,
    ...side(tip, A, f.jag[2], f.jag[3]),
  ];
}

function polyD(pts: number[][]) {
  return pts.length
    ? "M" + pts.map((p) => n1(p[0]) + " " + n1(p[1])).join("L") + "Z"
    : "";
}

function topSheetD(ys: number[], W: number, H: number, rimOff?: number[], tearProg = 1) {
  const scale = clamp01(tearProg * 2.4);
  let d = `M-20 -20L${W + 20} -20`;
  for (let i = ys.length - 1; i >= 0; i--) {
    const extra = rimOff ? rimOff[i] * scale : 0;
    d += `L${n1(XS[i] * W)} ${n1(ys[i] * H - extra)}`;
  }
  return d + "Z";
}

function bottomSheetD(
  ys: number[],
  W: number,
  H: number,
  rimOff?: number[],
  tearProg = 1
) {
  const scale = clamp01(tearProg * 2.4);
  let d = `M-20 ${H + 20}L${W + 20} ${H + 20}`;
  for (let i = ys.length - 1; i >= 0; i--) {
    const extra = rimOff ? rimOff[i] * scale : 0;
    d += `L${n1(XS[i] * W)} ${n1(ys[i] * H + extra)}`;
  }
  return d + "Z";
}
// #endregion

function LocationPopupCard() {
  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-sand/35 bg-[#141C14]/98 p-5 pb-11 text-left text-ivory shadow-[0_24px_56px_-12px_rgba(0,0,0,0.82)] sm:p-7 sm:pb-12"
      style={{
        backgroundImage:
          "radial-gradient(circle at 92% 8%, rgba(245,124,0,0.16), transparent 44%), radial-gradient(circle at 8% 92%, rgba(201,178,139,0.10), transparent 46%)",
      }}
    >

      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-orange sm:text-[11px]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange" />
            </span>
            Palghar · Maharashtra
          </div>
          <span className="border border-sand/25 bg-charcoal/55 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-sand">
            Verified Pin
          </span>
        </div>

        <OpeningStatusBadge showCountdown />

        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange/40 bg-orange/15 text-orange">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase leading-none tracking-tight text-ivory sm:text-3xl">
              {siteConfig.brandName}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-sand-soft">
              {siteConfig.location.fullAddress}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-sand/75">
              Weekend drive from Mumbai, Thane &amp; Vasai-Virar
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 bg-orange px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-charcoal transition-colors hover:bg-orange-bright sm:flex-none"
          >
            <Navigation className="h-3.5 w-3.5" />
            Open in Google Maps
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <Link
            href="/visit"
            className="inline-flex items-center justify-center gap-1.5 border border-sand/30 bg-charcoal/50 px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ivory transition-colors hover:border-orange hover:text-orange"
          >
            Visit Guide
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function NightToDaySection() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const sectionRef = useRef<HTMLElement>(null);
  const timeLabelRef = useRef<HTMLSpanElement>(null);
  const handTiltRef = useRef<HTMLDivElement>(null);
  const handQuickXRef = useRef<((v: number) => void) | null>(null);
  const handQuickRotRef = useRef<((v: number) => void) | null>(null);
  const tearSvgRef = useRef<SVGSVGElement>(null);
  const grainImgRef = useRef<SVGImageElement>(null);
  const topRimRef = useRef<SVGPathElement>(null);
  const topSheetRef = useRef<SVGPathElement>(null);
  const botRimRef = useRef<SVGPathElement>(null);
  const botSheetRef = useRef<SVGPathElement>(null);
  const topFlapRefs = useRef<(SVGPathElement | null)[]>([]);
  const botFlapRefs = useRef<(SVGPathElement | null)[]>([]);
  const topGradRefs = useRef<(SVGLinearGradientElement | null)[]>([]);
  const botGradRefs = useRef<(SVGLinearGradientElement | null)[]>([]);

  const reducedMotion = usePrefersReducedMotion();
  const isMobileOrCoarse = useIsMobileOrCoarse();

  const tearStateRef = useRef({
    W: 0,
    H: 0,
    prog: 0,
    px: -1e4,
    py: -1e4,
    raf: 0,
    top: makeEdgeTear(73, "top"),
    bot: makeEdgeTear(197, "bottom"),
    topLift: new Array(FLAPS_PER_EDGE).fill(0) as number[],
    botLift: new Array(FLAPS_PER_EDGE).fill(0) as number[],
  });

  const scheduleDraw = React.useCallback(() => {
    const st = tearStateRef.current;
    if (st.raf || typeof window === "undefined") return;

    const tick = () => {
      st.raf = 0;
      const { W, H, prog, top, bot, topLift, botLift, px, py } = st;
      if (!W || !H) return;

      const topYs = top.ys.map(
        (y, i) => CLOSED_Y + (y - CLOSED_Y) * easeTear((prog - top.lag[i]) / 0.54)
      );
      const botYs = bot.ys.map(
        (y, i) => CLOSED_Y + (y - CLOSED_Y) * easeTear((prog - bot.lag[i]) / 0.54)
      );

      // Seal 1.5px overlap when completely closed (prog === 0) so no hairline shows
      const sealTopD =
        prog < 0.01
          ? `M-20 -20L${W + 20} -20L${W + 20} ${n1(H * 0.5 + 1.5)}L-20 ${n1(H * 0.5 + 1.5)}Z`
          : topSheetD(topYs, W, H, top.rim, prog);
      topRimRef.current?.setAttribute(
        "d",
        prog < 0.01 ? "" : topSheetD(topYs, W, H)
      );
      topSheetRef.current?.setAttribute("d", sealTopD);
      botRimRef.current?.setAttribute(
        "d",
        prog < 0.01 ? "" : bottomSheetD(botYs, W, H)
      );
      botSheetRef.current?.setAttribute("d", bottomSheetD(botYs, W, H, bot.rim, prog));

      let keepGoing = false;
      const renderFlaps = (
        edge: EdgeTear,
        ys: number[],
        lifts: number[],
        pathEls: (SVGPathElement | null)[],
        gradEls: (SVGLinearGradientElement | null)[]
      ) => {
        edge.flaps.forEach((f, k) => {
          const el = pathEls[k];
          const gr = gradEls[k];
          if (!el || !gr) return;

          const baseOpen = easeTear((prog - edge.lag[f.at] - 0.14) / 0.34);
          const b = Math.min(ys.length - 1, f.at + f.span);
          const mx = ((XS[f.at] + XS[b]) / 2) * W;
          const my = ((ys[f.at] + ys[b]) / 2) * H;
          const near =
            reducedMotion || prog < 0.15
              ? 0
              : clamp01(1 - Math.hypot(px - mx, py - my) / (0.2 * Math.max(W, 520)));
          lifts[k] += (near - lifts[k]) * 0.15;
          if (Math.abs(near - lifts[k]) > 0.004) keepGoing = true;

          const o = baseOpen * (1 + 0.32 * lifts[k]);
          if (o < 0.01) {
            el.setAttribute("d", "");
            return;
          }
          const pts = flapPoly(ys, f, W, H, o);
          el.setAttribute("d", polyD(pts));
          const tip = pts[f.span + 3];
          gr.setAttribute("x1", String(mx));
          gr.setAttribute("y1", String(my));
          gr.setAttribute("x2", String(tip[0]));
          gr.setAttribute("y2", String(tip[1]));
        });
      };

      renderFlaps(top, topYs, topLift, topFlapRefs.current, topGradRefs.current);
      renderFlaps(bot, botYs, botLift, botFlapRefs.current, botGradRefs.current);

      if (keepGoing) {
        st.raf = window.requestAnimationFrame(tick);
      }
    };

    st.raf = window.requestAnimationFrame(tick);
  }, [reducedMotion]);

  // Generate 160x160 monochrome paper-pulp noise tile directly onto SVG pattern (desktop only)
  useEffect(() => {
    if (reducedMotion || isMobileOrCoarse) return;
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 160;
    const g = c.getContext("2d");
    if (!g) return;
    const img = g.createImageData(160, 160);
    const r = rng(42);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r() < 0.5 ? 25 : 245;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = Math.floor(r() * 52);
    }
    g.putImageData(img, 0, 0);
    grainImgRef.current?.setAttribute("href", c.toDataURL());
  }, [reducedMotion, isMobileOrCoarse]);

  useEffect(() => {
    const el = sectionRef.current;
    const st = tearStateRef.current;
    if (!el || reducedMotion || isMobileOrCoarse) return;

    const syncSize = () => {
      st.W = el.clientWidth;
      st.H = el.clientHeight;
      const svg = tearSvgRef.current;
      if (svg && st.W > 0 && st.H > 0) {
        svg.setAttribute("width", String(st.W));
        svg.setAttribute("height", String(st.H));
        svg.setAttribute("viewBox", `0 0 ${st.W} ${st.H}`);
      }
      scheduleDraw();
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => {
      ro.disconnect();
      window.cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [scheduleDraw, reducedMotion, isMobileOrCoarse]);

  useGSAP(
    () => {
      if (reducedMotion || isMobileOrCoarse || !sectionRef.current) return;

      const root = sectionRef.current;
      const clock = { minutes: 315 };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: isMobileOrCoarse ? "+=1250" : "+=1550",
          pin: true,
          pinSpacing: true,
          scrub: isMobileOrCoarse ? 0.25 : 0.45,
          anticipatePin: isMobileOrCoarse ? 0 : 1,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            const nextProg = clamp01((self.progress - 0.44) / 0.4);
            tearStateRef.current.prog = nextProg;
            scheduleDraw();
          },
          onUpdate: (self) => {
            // Tear opens straight from the middle the moment the rising sun hits center (0.44 -> 0.84)
            const nextProg = clamp01((self.progress - 0.44) / 0.4);
            const tearThreshold = isMobileOrCoarse ? 0.012 : 0.002;
            if (
              nextProg === 0 ||
              nextProg === 1 ||
              Math.abs(nextProg - tearStateRef.current.prog) > tearThreshold
            ) {
              tearStateRef.current.prog = nextProg;
              scheduleDraw();
            }
          },
        },
      });

      // Phase 1: Night sky fades & moon sets cleanly
      tl.to("[data-sky-twilight]", { opacity: 1, duration: 0.28, ease: "power1.inOut" }, 0)
        .to(
          "[data-stars]",
          { opacity: 0, y: 36, scale: 0.95, duration: 0.26, ease: "power2.in" },
          0
        )
        .to(
          "[data-moon]",
          { x: -55, y: 170, scale: 0.72, opacity: 0, duration: 0.28, ease: "power2.in" },
          0
        )
        .to(
          "[data-night-text]",
          { opacity: 0, y: -22, duration: 0.22, ease: "power2.in" },
          0.04
        )
        // Phase 2: Sun rises straight to the dead-middle + golden dawn blooms
        .to("[data-sky-dawn]", { opacity: 1, duration: 0.28, ease: "power1.inOut" }, 0.14)
        .fromTo(
          "[data-sun-group]",
          { y: 240, x: 0, scale: 0.65, opacity: 0 },
          { y: 0, x: 0, scale: 1.18, opacity: 1, duration: 0.3, ease: "power2.out" },
          0.14
        )
        .to("[data-sun-rays]", { rotation: 36, scale: 1.24, duration: 0.34, ease: "none" }, 0.14)
        .to("[data-ridge-far]", { y: 24, opacity: 0.35, duration: 0.36, ease: "none" }, 0.12)
        .to("[data-ridge-mid]", { y: 42, opacity: 0.25, duration: 0.36, ease: "none" }, 0.12)
        .to("[data-ridge-near]", { y: 70, opacity: 0, duration: 0.34, ease: "power1.in" }, 0.16)
        .fromTo(
          "[data-mist]",
          { xPercent: -8, opacity: 0.08 },
          { xPercent: 8, opacity: 0.65, duration: 0.26, ease: "sine.inOut" },
          0.14
        )
        // Phase 3: At sun-in-middle (0.39), daylight paper blooms & immediately punches open from center
        .to("[data-sky-day]", { opacity: 1, duration: 0.12, ease: "power2.inOut" }, 0.38)
        .to("[data-mist]", { opacity: 0, duration: 0.1, ease: "power1.out" }, 0.38)
        .to("[data-sun-group]", { opacity: 0.12, scale: 1.35, duration: 0.14, ease: "power1.out" }, 0.4)
        .to("[data-paper-layer]", { opacity: 1, duration: 0.1, ease: "power2.out" }, 0.38)
        // Phase 4: Center punch shock right where the sun sat
        .fromTo(
          "[data-tear-seams]",
          { scale: 0.25, opacity: 0 },
          { scale: 1.08, opacity: 1, duration: 0.08, ease: "power3.out" },
          0.42
        )
        .to("[data-tear-seams]", { opacity: 0, scale: 1.45, duration: 0.1, ease: "power2.in" }, 0.48)
        // Phase 5: Hand pushes out from torn seam holding & gripping the Location Pop-Up
        .fromTo(
          "[data-hand-assembly]",
          { y: 165, scale: 0.7, rotation: -7, opacity: 0 },
          { y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.32, ease: "back.out(1.3)" },
          0.52
        )
        .fromTo(
          "[data-grip-finger]",
          { y: 6, scaleY: 0.86, opacity: 0, transformOrigin: "50% 100%" },
          { y: 0, scaleY: 1, opacity: 1, stagger: 0.035, duration: 0.24, ease: "back.out(1.6)" },
          0.56
        )
        // Clock telemetry
        .to(
          clock,
          {
            minutes: 405,
            duration: 1,
            ease: "none",
            onUpdate: () => {
              if (!timeLabelRef.current) return;
              const mins = Math.round(clock.minutes);
              const hh = String(Math.floor(mins / 60)).padStart(2, "0");
              const mm = String(mins % 60).padStart(2, "0");
              const phase =
                mins < 342
                  ? "NIGHT TRAIL"
                  : mins < 362
                    ? "FIRST LIGHT"
                    : "PALGHAR · PIN REVEALED";
              timeLabelRef.current.textContent = `${hh}:${mm} AM · ${phase}`;
            },
          },
          0
        )
        .to(
          "[data-clock-pill]",
          {
            color: "#0B0B0B",
            borderColor: "rgba(31,42,31,0.25)",
            backgroundColor: "rgba(248,246,239,0.92)",
            duration: 0.16,
          },
          0.4
        );

      // Continuous living micro-motion for the hand & fingers (paused whenever section is off-screen)
      const idleTweens: gsap.core.Tween[] = [
        gsap.to("[data-hand-float]", {
          y: -5,
          rotation: 0.85,
          duration: 2.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          paused: true,
        }),
        gsap.to("[data-finger-thumb]", {
          rotation: 3.6,
          x: 2,
          y: -1.5,
          duration: 1.85,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          paused: true,
        }),
      ];

      const fingerEls = root.querySelectorAll<SVGGElement>("[data-finger-idx]");
      fingerEls.forEach((el, idx) => {
        idleTweens.push(
          gsap.to(el, {
            y: idx % 2 === 0 ? -2.4 : -1.8,
            rotation: (idx - 1.5) * 1.35,
            duration: 1.6 + idx * 0.24,
            delay: idx * 0.18,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            transformOrigin: "50% 100%",
            paused: true,
          })
        );
      });

      const idleIo = new IntersectionObserver(
        ([entry]) => {
          const active = entry.isIntersecting && !document.hidden;
          for (const tw of idleTweens) {
            if (active) tw.play();
            else tw.pause();
          }
        },
        { threshold: 0.05 }
      );
      idleIo.observe(root);

      if (!isMobileOrCoarse && handTiltRef.current) {
        handQuickXRef.current = gsap.quickTo(handTiltRef.current, "x", {
          duration: 0.55,
          ease: "power3.out",
        });
        handQuickRotRef.current = gsap.quickTo(handTiltRef.current, "rotation", {
          duration: 0.55,
          ease: "power3.out",
        });
      }

      return () => {
        idleIo.disconnect();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion, isMobileOrCoarse, scheduleDraw] }
  );

  const onPointerMove = (e: React.PointerEvent) => {
    if (reducedMotion || isMobileOrCoarse || e.pointerType !== "mouse" || !sectionRef.current) {
      return;
    }
    const { W, H } = tearStateRef.current;
    const width = W || sectionRef.current.clientWidth;
    const height = H || sectionRef.current.clientHeight;
    const r = sectionRef.current.getBoundingClientRect();
    const lx = e.clientX - r.left;
    const ly = e.clientY - r.top;
    tearStateRef.current.px = lx;
    tearStateRef.current.py = ly;
    scheduleDraw();

    if (width > 0 && height > 0) {
      const nx = (lx / width - 0.5) * 2;
      handQuickXRef.current?.(nx * 10);
      handQuickRotRef.current?.(nx * 2.4);
    }
  };

  const onPointerLeave = () => {
    tearStateRef.current.px = -1e4;
    tearStateRef.current.py = -1e4;
    scheduleDraw();
    handQuickXRef.current?.(0);
    handQuickRotRef.current?.(0);
  };

  if (reducedMotion) {
    return (
      <section
        aria-label="Shambhala Adventures Palghar Location"
        className="relative overflow-hidden border-t border-olive/15 bg-ivory py-16 text-charcoal sm:py-24 sh-topo-light"
      >
        <div className="mx-auto max-w-lg px-5">
          <LocationPopupCard />
        </div>
      </section>
    );
  }

  return (
    <div>
      {/* Mobile / Touch Zero-Lag Horizon & Location Reveal (No Pinning, No Heavy SVG Tear) */}
      <section
        aria-label="Shambhala Adventures Palghar Location"
        className="relative overflow-hidden border-t border-sand/15 bg-gradient-to-b from-[#080B07] via-[#1C2836] to-[#EFECE3] py-14 text-ivory sm:py-16 lg:hidden"
      >
        <div className="mx-auto max-w-lg px-5">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-2 border border-sand/25 bg-charcoal/85 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-sand">
              <span className="h-2 w-2 rounded-full bg-orange" />
              First Light · Palghar Grounds
            </span>
            <h2 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-ivory sm:text-5xl">
              Out of the Dark.
            </h2>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-orange">
              Palghar · Location Revealed
            </p>
          </div>
          <LocationPopupCard />
        </div>
      </section>

      {/* Desktop Pinned Night-to-Day Paper Tear Reveal */}
      <section
        ref={sectionRef}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        aria-label="Night to Day Horizon Transition & Location Reveal"
        className="relative hidden lg:block h-[100svh] w-full overflow-hidden bg-[#080B07] select-none"
    >
      {/* Sky Layers */}
      <div
        data-sky-twilight
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "linear-gradient(to bottom, #0F1726 0%, #1C2836 48%, #343F2E 85%, #161E14 100%)",
        }}
      />
      <div
        data-sky-dawn
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "linear-gradient(to bottom, #354759 0%, #9E6E52 38%, #E5A462 72%, #F3D9B1 100%)",
        }}
      />
      <div
        data-sky-day
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 bg-[#EFECE3]"
      />

      {/* Stars & Crescent Moon */}
      <svg
        data-stars
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[55%] w-full"
      >
        {STARS.map((s, idx) => (
          <circle key={idx} cx={s.cx} cy={s.cy} r={s.r} fill="#F8F6EF" fillOpacity={s.o} />
        ))}
      </svg>

      <div
        data-moon
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] right-[16%] h-16 w-16 sm:h-20 sm:w-20"
      >
        <svg viewBox="0 0 80 80" fill="none" className="h-full w-full">
          <circle cx="40" cy="40" r="34" fill="#F8F6EF" fillOpacity="0.1" />
          <path d="M47 16a24 24 0 1 0 17 41.2A21 21 0 0 1 47 16Z" fill="#F8F6EF" />
        </svg>
      </div>

      {/* Rising Sun */}
      <div
        data-sun-group
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 opacity-0"
      >
        <div className="relative flex h-[340px] w-[340px] items-center justify-center sm:h-[460px] sm:w-[460px]">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(255,143,31,0.52) 0%, rgba(245,124,0,0.22) 38%, rgba(248,246,239,0) 72%)",
            }}
          />
          <svg
            data-sun-rays
            viewBox="0 0 200 200"
            className="absolute h-72 w-72 opacity-40 sm:h-96 sm:w-96"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1="100"
                y1="10"
                x2="100"
                y2="34"
                stroke="#FFD59E"
                strokeWidth="1.5"
                strokeLinecap="round"
                transform={`rotate(${i * 30} 100 100)`}
              />
            ))}
          </svg>
          <div
            className="relative h-24 w-24 rounded-full sm:h-32 sm:w-32"
            style={{
              background:
                "radial-gradient(circle at 45% 40%, #FFF9EB 0%, #FFAE42 62%, #F57C00 100%)",
              boxShadow: "0 0 80px 24px rgba(245, 124, 0, 0.45)",
            }}
          />
        </div>
      </div>

      {/* Mist */}
      <div
        data-mist
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-10%] bottom-[20%] h-44 opacity-0"
        style={{
          background:
            "radial-gradient(ellipse 58% 48% at 50% 50%, rgba(248,246,239,0.68), rgba(223,207,175,0.28) 52%, transparent 82%)",
        }}
      />

      {/* Hills */}
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] w-full"
      >
        <path
          data-ridge-far
          d="M0 190 Q240 120 480 170 T960 150 T1440 180 L1440 360 L0 360 Z"
          fill="#1F2A1F"
          fillOpacity="0.85"
        />
        <path
          data-ridge-mid
          d="M0 245 Q280 185 560 230 T1060 205 T1440 240 L1440 360 L0 360 Z"
          fill="#141C14"
        />
        <path
          data-ridge-near
          d="M0 295 Q360 255 720 290 T1440 275 L1440 360 L0 360 Z"
          fill="#080B07"
        />
      </svg>

      {/* Night Headline */}
      <div className="pointer-events-none relative z-10 flex h-full items-center justify-center px-5 text-center">
        <div data-night-text className="max-w-2xl">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-orange">
            Palghar · Before First Light
          </span>
          <h2 className="mt-3 display-section font-extrabold text-ivory">
            Out Of The Dark.
          </h2>
        </div>
      </div>

      {/* Textured Procedural Torn Paper Stage (Pushpin-style pulp grain, 84-pt ragged fiber rim & curled flaps) */}
      <div
        data-paper-layer
        className="pointer-events-none absolute inset-0 z-20 opacity-0"
      >
        {/* Recessed Dark Background + Upper Torn Cardstock Sheet (Behind Card so Card Pops Outside Paper) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 block h-full w-full"
        >
          <defs>
            <radialGradient id={uid + "under"} cx=".5" cy=".52" r=".6">
              <stop offset="0%" stopColor="#263326" />
              <stop offset="55%" stopColor="#121912" />
              <stop offset="100%" stopColor="#090D09" />
            </radialGradient>
            <linearGradient id={uid + "topLit"} x1="0" y1="0" x2=".3" y2="1">
              <stop offset="0%" stopColor="#FAF8F2" />
              <stop offset="65%" stopColor="#EFECE2" />
              <stop offset="100%" stopColor="#E4DFD1" />
            </linearGradient>
            <filter id={uid + "dTop"} x="-5%" y="-10%" width="110%" height="130%">
              <feDropShadow
                dx="0"
                dy="4"
                stdDeviation="5"
                floodColor="#091009"
                floodOpacity=".42"
              />
            </filter>
            <path id={uid + "ts"} ref={topSheetRef} />
          </defs>
          <rect width="100%" height="100%" fill={`url(#${uid}under)`} />
          <rect
            width="100%"
            height="100%"
            fill={`url(#${uid}gr)`}
            opacity=".42"
          />

          {/* Upper Torn Cardstock Sheet + White Fiber Rim */}
          <g filter={isMobileOrCoarse ? undefined : `url(#${uid}dTop)`}>
            <path ref={topRimRef} fill="#ffffff" />
            <use href={`#${uid}ts`} fill={`url(#${uid}topLit)`} />
            <use
              href={`#${uid}ts`}
              fill={`url(#${uid}gr)`}
              opacity=".72"
            />
          </g>

          {/* Upper Ripped Edge Curled Flaps */}
          <g filter={isMobileOrCoarse ? undefined : `url(#${uid}dFlap)`}>
            {Array.from({ length: FLAPS_PER_EDGE }, (_, k) => (
              <path
                key={"tf" + k}
                ref={(el) => {
                  topFlapRefs.current[k] = el;
                }}
                fill={`url(#${uid}tfg${k})`}
              />
            ))}
          </g>
        </svg>

        {/* Foreground Lower Torn Cardstock Sheet + Curled Flaps (In Front of Hand Sleeve) */}
        <svg
          ref={tearSvgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 block h-full w-full"
        >
          <defs>
            <pattern
              id={uid + "gr"}
              width="160"
              height="160"
              patternUnits="userSpaceOnUse"
            >
              <image ref={grainImgRef} width="160" height="160" />
            </pattern>
            <linearGradient id={uid + "botLit"} x1=".2" y1="0" x2=".6" y2="1">
              <stop offset="0%" stopColor="#F2EFE6" />
              <stop offset="55%" stopColor="#EAE5D8" />
              <stop offset="100%" stopColor="#E0DACB" />
            </linearGradient>
            <filter id={uid + "dBot"} x="-5%" y="-20%" width="110%" height="130%">
              <feDropShadow
                dx="0"
                dy="-4"
                stdDeviation="5"
                floodColor="#091009"
                floodOpacity=".42"
              />
            </filter>
            <filter id={uid + "dFlap"} x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow
                dx="-2"
                dy="4"
                stdDeviation="4"
                floodColor="#091009"
                floodOpacity=".32"
              />
            </filter>

            {Array.from({ length: FLAPS_PER_EDGE }, (_, k) => (
              <linearGradient
                key={"tg" + k}
                id={uid + "tfg" + k}
                ref={(el) => {
                  topGradRefs.current[k] = el;
                }}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#b0b6bd" />
                <stop offset=".48" stopColor="#e3e6ea" />
                <stop offset="1" stopColor="#ffffff" />
              </linearGradient>
            ))}
            {Array.from({ length: FLAPS_PER_EDGE }, (_, k) => (
              <linearGradient
                key={"bg" + k}
                id={uid + "bfg" + k}
                ref={(el) => {
                  botGradRefs.current[k] = el;
                }}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#aeb4bc" />
                <stop offset=".48" stopColor="#e2e5e9" />
                <stop offset="1" stopColor="#ffffff" />
              </linearGradient>
            ))}

            <path id={uid + "bs"} ref={botSheetRef} />
          </defs>

          {/* Lower Torn Cardstock Sheet + White Fiber Rim */}
          <g filter={isMobileOrCoarse ? undefined : `url(#${uid}dBot)`}>
            <path ref={botRimRef} fill="#ffffff" />
            <use href={`#${uid}bs`} fill={`url(#${uid}botLit)`} />
            <use
              href={`#${uid}bs`}
              fill={`url(#${uid}gr)`}
              opacity=".72"
            />
          </g>

          {/* 3D Shaded Curled Flaps along Lower Ripped Edge */}
          <g filter={isMobileOrCoarse ? undefined : `url(#${uid}dFlap)`}>
            {Array.from({ length: FLAPS_PER_EDGE }, (_, k) => (
              <path
                key={"bf" + k}
                ref={(el) => {
                  botFlapRefs.current[k] = el;
                }}
                fill={`url(#${uid}bfg${k})`}
              />
            ))}
          </g>
        </svg>

        {/* Quick Impact Flash right at the Center Seam before Opening */}
        <svg
          data-tear-seams
          viewBox="0 0 220 220"
          className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 opacity-0"
        >
          <circle
            cx="110"
            cy="110"
            r="26"
            fill="none"
            stroke="#F57C00"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <g stroke="#1F2A1F" strokeWidth="1.8" strokeLinecap="round" fill="none">
            <path d="M110 110 L82 78 L64 60" />
            <path d="M110 110 L142 76 L164 54" />
            <path d="M110 110 L76 138 L52 162" />
            <path d="M110 110 L144 140 L168 164" />
          </g>
        </svg>
        {/* Hand Emerging From Behind Torn Breach & Holding the Location Pop-Up */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 pt-16 sm:pt-12">
        <div
          ref={handTiltRef}
          className="relative flex w-full max-w-[460px] flex-col items-center will-change-transform"
        >
          <div
            data-hand-assembly
            className="relative flex w-full flex-col items-center opacity-0 origin-bottom"
          >
            <div
              data-hand-float
              className="relative flex w-full flex-col items-center"
            >
              {/* Interactive Card Held Inside the Hand */}
              <div className="pointer-events-auto relative z-20 w-full">
                <LocationPopupCard />

                {/* Editorial Flat-Vector Right Hand Digits (Thumb 2-seg + 4 Fingers 3-seg each) */}
                <svg
                  viewBox="0 0 460 96"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-auto w-full translate-y-[18.75%] overflow-visible"
                >
                  <defs>
                    <filter id={uid + "fSh"} x="-20%" y="-30%" width="140%" height="135%">
                      <feDropShadow
                        dx="0"
                        dy="-2"
                        stdDeviation="2.5"
                        floodColor="#050805"
                        floodOpacity="0.45"
                      />
                    </filter>
                  </defs>

                  {/* Opposable Thumb (2 segments: proximal + distal pad, connecting straight to thenar pad) */}
                  <g
                    data-grip-finger
                    data-finger-thumb
                    filter={isMobileOrCoarse ? undefined : `url(#${uid}fSh)`}
                    style={{ transformOrigin: "106px 94px" }}
                  >
                    {/* Base warm brown silhouette + thin clean editorial outline */}
                    <path
                      d="M84 88 C80 74 81 58 84 48 C86 38 92 31 101 31 C110 31 116 39 118 50 C121 63 123 76 125 90 Z"
                      fill="#B57854"
                      stroke="#2A1710"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    {/* Tonal Step 2: Soft sunlit highlight on thumb belly */}
                    <path
                      d="M89 44 C91 37 96 34 102 34 C108 35 112 41 113 50 C114 60 112 72 108 79 C100 78 91 72 88 61 Z"
                      fill="#CC906C"
                    />
                    {/* Tonal Step 3: Soft shaded underside */}
                    <path
                      d="M111 47 C115 58 118 72 121 88 L108 88 C111 74 112 60 111 47 Z"
                      fill="#8D5438"
                      fillOpacity="0.55"
                    />
                    {/* Single interphalangeal joint crease (2 segments) */}
                    <path
                      d="M87 60 Q101 56 114 61"
                      stroke="#2A1710"
                      strokeOpacity="0.65"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M91 63 Q101 60 110 64"
                      stroke="#8D5438"
                      strokeOpacity="0.55"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Index Finger (3 segments: proximal, middle, distal) */}
                  <g data-grip-finger data-finger-idx="0" filter={isMobileOrCoarse ? undefined : `url(#${uid}fSh)`}>
                    <path
                      d="M191 90 C190 77 190 64 191 54 C192 43 196 37 203 37 C210 37 214 43 215 54 C216 64 216 77 215 90 Z"
                      fill="#B57854"
                      stroke="#2A1710"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M195 54 C195 45 198 40 202 40 C206 40 208 45 208 55 L207 79 L195 79 Z"
                      fill="#CC906C"
                    />
                    <path
                      d="M208 48 C212 52 214 68 213 89 L206 89 C208 74 209 58 208 48 Z"
                      fill="#8D5438"
                      fillOpacity="0.55"
                    />
                    {/* Two knuckle creases -> 3 distinct segments */}
                    <path
                      d="M193 56 Q203 54 213 56 M193 74 Q203 72 213 74"
                      stroke="#2A1710"
                      strokeOpacity="0.6"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Middle Finger (longest digit, 3 segments) */}
                  <g data-grip-finger data-finger-idx="1" filter={isMobileOrCoarse ? undefined : `url(#${uid}fSh)`}>
                    <path
                      d="M222 90 C221 75 221 60 222 48 C223 36 227 30 235 30 C242 30 246 36 247 48 C248 60 248 75 247 90 Z"
                      fill="#B57854"
                      stroke="#2A1710"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M226 48 C226 38 229 33 234 33 C238 33 240 38 240 48 L239 78 L226 78 Z"
                      fill="#CC906C"
                    />
                    <path
                      d="M240 42 C244 46 246 66 245 89 L238 89 C240 72 241 54 240 42 Z"
                      fill="#8D5438"
                      fillOpacity="0.55"
                    />
                    <path
                      d="M224 51 Q235 49 245 51 M224 70 Q235 68 245 70"
                      stroke="#2A1710"
                      strokeOpacity="0.6"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Ring Finger (close to index length, 3 segments) */}
                  <g data-grip-finger data-finger-idx="2" filter={isMobileOrCoarse ? undefined : `url(#${uid}fSh)`}>
                    <path
                      d="M254 90 C253 77 253 64 254 55 C255 44 259 38 266 38 C273 38 277 44 278 55 C279 65 278 78 276 90 Z"
                      fill="#B57854"
                      stroke="#2A1710"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M258 55 C258 46 261 41 265 41 C269 41 271 46 271 55 L270 79 L258 79 Z"
                      fill="#CC906C"
                    />
                    <path
                      d="M271 49 C275 53 276 69 274 89 L268 89 C270 74 271 59 271 49 Z"
                      fill="#8D5438"
                      fillOpacity="0.55"
                    />
                    <path
                      d="M256 57 Q266 55 276 57 M256 75 Q266 73 275 75"
                      stroke="#2A1710"
                      strokeOpacity="0.6"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Pinky Finger (shortest digit, 3 segments) */}
                  <g data-grip-finger data-finger-idx="3" filter={isMobileOrCoarse ? undefined : `url(#${uid}fSh)`}>
                    <path
                      d="M284 90 C284 79 285 69 286 61 C287 52 291 47 297 47 C303 47 306 52 307 61 C308 70 306 81 303 90 Z"
                      fill="#B57854"
                      stroke="#2A1710"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M288 61 C288 54 291 50 295 50 C298 50 300 54 300 61 L299 80 L288 80 Z"
                      fill="#CC906C"
                    />
                    <path
                      d="M300 56 C303 60 304 72 301 89 L296 89 C298 76 299 65 300 56 Z"
                      fill="#8D5438"
                      fillOpacity="0.55"
                    />
                    <path
                      d="M287 63 Q296 61 305 63 M286 78 Q295 76 303 78"
                      stroke="#2A1710"
                      strokeOpacity="0.58"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
              </div>

              {/* Editorial Flat-Vector Palm (Palm Creases, Thenar Pad, Wrist Tendons & Extended Olive Sleeve Cuff) */}
              <div aria-hidden="true" className="pointer-events-none relative z-10 -mt-[3.91%] -mb-24 w-full">
                <svg
                  viewBox="0 0 460 280"
                  fill="none"
                  className="h-auto w-full drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
                >
                  {/* Base Palm Silhouette + Thin Clean Outline */}
                  <path
                    d="M84 4 C86 30 108 50 158 64 L168 100 L274 100 C284 74 299 36 305 4 Z"
                    fill="#B57854"
                    stroke="#2A1710"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />

                  {/* Tonal Step 2: Raised Thenar Pad & Outer Palm Cushion */}
                  <path
                    d="M92 10 C98 28 118 44 152 54 C162 42 162 24 146 12 Z"
                    fill="#CC906C"
                  />
                  <path
                    d="M262 12 L296 12 C291 34 281 62 271 84 C260 66 258 34 262 12 Z"
                    fill="#CC906C"
                    fillOpacity="0.65"
                  />

                  {/* Tonal Step 3: Soft Under-Card Shadow + Palm Hollow */}
                  <path
                    d="M88 6 L302 6 L296 22 Q196 34 102 20 Z"
                    fill="#8D5438"
                    fillOpacity="0.55"
                  />

                  {/* Soft Palm Creases (Lifeline around Thenar Pad + Upper Transverse Crease) */}
                  <path
                    d="M148 16 C166 30 172 48 168 64"
                    stroke="#8D5438"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M174 36 Q216 42 264 34"
                    stroke="#8D5438"
                    strokeOpacity="0.85"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />

                  {/* Natural Tendons at the Wrist */}
                  <path
                    d="M196 58 Q202 78 203 96 M222 56 Q224 78 224 96 M248 56 Q244 78 242 96"
                    stroke="#8D5438"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  {/* Subtle Paper-Grain Texture Across Hand */}
                  <path
                    d="M84 4 C86 30 108 50 158 64 L168 100 L274 100 C284 74 299 36 305 4 Z"
                    fill={`url(#${uid}gr)`}
                    opacity="0.35"
                  />

                  {/* Dark Olive-Green Jacket Sleeve Cuff with Thin Orange Wrist Stripe (Extended Behind Paper) */}
                  <path
                    d="M156 96 C192 90 252 90 288 97 L328 280 L120 280 Z"
                    fill="#1C251C"
                    stroke="#0D130D"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  {/* Sleeve Fold Tonal Step */}
                  <path
                    d="M160 98 C184 94 210 94 228 96 L210 280 L122 280 Z"
                    fill="#263326"
                    fillOpacity="0.7"
                  />
                  {/* Thin Orange Stripe at the Wrist */}
                  <path
                    d="M161 110 Q222 104 284 111"
                    stroke="#F57C00"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M156 96 C192 90 252 90 288 97 L328 280 L120 280 Z"
                    fill={`url(#${uid}gr)`}
                    opacity="0.3"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Top Scrubbed Clock Pill */}
      <div className="pointer-events-none absolute inset-x-0 top-20 z-40 flex justify-center px-5 sm:top-24">
        <div
          data-clock-pill
          className="inline-flex items-center gap-2.5 border border-sand/25 bg-charcoal/90 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-sand"
        >
          <span className="h-2 w-2 rounded-full bg-orange" />
          <span ref={timeLabelRef}>05:15 AM · NIGHT TRAIL</span>
        </div>
      </div>
      </section>
    </div>
  );
}
