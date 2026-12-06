"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Crosshair } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import { phase1Activities } from "@/config/activities";
import { siteConfig } from "@/config/site";
import { usePrefersReducedMotion } from "@/components/motion/GsapEngine";
import { useIsLowPowerDevice } from "@/lib/deviceTier";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, useGSAP);

interface BoardNode {
  activity: (typeof phase1Activities)[number];
  left: number;
  top: number;
  width: number;
  height: number;
  tiltDeg: number;
  zoneTag: string;
  imageSrc?: string;
  noOverlay?: boolean;
  footerTitle?: string;
}

/**
 * 3000x2000 evidence-board world coordinates.
 * Diagonal spacing ensures zooming into one map pushes the previous map out of frame
 * while pulling back reveals the glowing connecting road ahead.
 */
const BOARD_W = 3000;
const BOARD_H = 2000;

const BOARD_NODES: BoardNode[] = [
  {
    activity: phase1Activities[0], // Paintball Arena (3:4 portrait poster)
    left: 382,
    top: 310,
    width: 375,
    height: 500,
    tiltDeg: -1.6,
    zoneTag: "STOP 01 · PAINTBALL",
    imageSrc: "/images/paintball-poster.jpg",
    noOverlay: true,
    footerTitle: "Paintball",
  },
  {
    activity: phase1Activities[1], // Target Shooting (3:4 portrait poster)
    left: 1103,
    top: 1050,
    width: 375,
    height: 500,
    tiltDeg: 1.4,
    zoneTag: "STOP 02 · SHOOTING LANE",
    imageSrc: "/images/target-shooting-poster.jpg",
    noOverlay: true,
    footerTitle: "Target Shooting",
  },
  {
    activity: phase1Activities[2], // Archery (3:4 portrait poster)
    left: 1890,
    top: 340,
    width: 375,
    height: 500,
    tiltDeg: -1.2,
    zoneTag: "STOP 03 · ARCHERY",
    imageSrc: "/images/archery-poster.jpg",
    noOverlay: true,
    footerTitle: "Archery",
  },
  {
    activity: phase1Activities[3], // Cricket Practice Machine (3:4 portrait poster)
    left: 2463,
    top: 1120,
    width: 375,
    height: 500,
    tiltDeg: 1.1,
    zoneTag: "STOP 04 · CRICKET NET",
    imageSrc: "/images/cricket-poster.png",
    noOverlay: true,
    footerTitle: "Cricket Net",
  },
];

const BOARD_ROADS = [
  // Edge-to-edge wide U-shaped arcs (never overlap inside card images)
  {
    id: "eb-road-1",
    d: "M 570 810 C 570 1240, 800 1300, 1103 1300",
  },
  {
    id: "eb-road-2",
    d: "M 1478 1300 C 1880 1300, 2078 1180, 2078 840",
  },
  {
    id: "eb-road-3",
    d: "M 2265 590 C 2560 590, 2650 760, 2650 1120",
  },
];

function camTo(
  node: BoardNode,
  zoom: number,
  vw: number,
  vh: number,
  yRatio = 0.5
) {
  const cx = node.left + node.width / 2;
  const cy = node.top + node.height / 2;
  return {
    x: vw / 2 - cx * zoom,
    y: vh * yRatio - cy * zoom,
    scale: zoom,
  };
}

export function MapTrailSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const [activeStop, setActiveStop] = useState(1);
  const reducedMotion = usePrefersReducedMotion();
  const lowPower = useIsLowPowerDevice();
  const simplifyMotion = reducedMotion || lowPower;

  const handleSkipSection = () => {
    const el = sectionRef.current;
    if (!el) return;
    const st = ScrollTrigger.getAll().find((t) => t.trigger === el);
    const targetY = st
      ? st.end + 2
      : el.offsetTop + el.offsetHeight;
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  useGSAP(
    () => {
      if (!sectionRef.current || !worldRef.current || !tiltRef.current) return;

      const world = worldRef.current;
      const tiltWrap = tiltRef.current;
      const stopEls = Array.from(
        world.querySelectorAll<HTMLElement>("[data-eb-stop]")
      );
      const pinEls = Array.from(
        world.querySelectorAll<HTMLElement>("[data-eb-pin]")
      );
      const roadGlows = Array.from(
        world.querySelectorAll<SVGPathElement>("[data-eb-road-glow]")
      );
      const roadBases = Array.from(
        world.querySelectorAll<SVGPathElement>("[data-eb-road-base]")
      );
      const roadCores = Array.from(
        world.querySelectorAll<SVGPathElement>("[data-eb-road-core]")
      );
      const traveller = world.querySelector<SVGGElement>("[data-eb-traveller]");

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (simplifyMotion) {
        // Fit whole board overview statically when reduced motion is preferred
        const fitZoom = Math.min((vw * 0.9) / BOARD_W, (vh * 0.78) / BOARD_H);
        gsap.set(world, {
          x: (vw - BOARD_W * fitZoom) / 2,
          y: (vh - BOARD_H * fitZoom) / 2,
          scale: fitZoom,
        });
        gsap.set(stopEls, { opacity: 1 });
        gsap.set([...roadGlows, ...roadBases, ...roadCores], { drawSVG: "100%" });
        return;
      }

      const mm = gsap.matchMedia();

      const getMetrics = () => {
        const curVw = window.innerWidth;
        const curVh = window.innerHeight;
        const tW = Math.min(1, Math.max(0, (curVw - 360) / (1280 - 360)));
        const tH = Math.min(1, Math.max(0, (curVh - 420) / (900 - 420)));
        const maxZoom = 0.88 + tW * (1.26 - 0.88);
        const vwCap = (curVw * (0.78 - tW * 0.42)) / 375;
        const vhCap = (curVh * (0.48 + tH * 0.2)) / 500;
        const focusZoom = Math.min(maxZoom, vwCap, vhCap);
        const pullZoom = 0.31 + tW * (0.56 - 0.31);
        const yRatio = 0.54 - tW * 0.04;
        return { curVw, curVh, focusZoom, pullZoom, yRatio };
      };

      const dynamicCam = (
        node: BoardNode,
        mode: "focus" | "pull" | "mid"
      ) => ({
        x: () => {
          const { curVw, curVh, focusZoom, pullZoom, yRatio } = getMetrics();
          const zoom =
            mode === "focus"
              ? focusZoom
              : mode === "pull"
                ? pullZoom
                : pullZoom * 1.04;
          return camTo(node, zoom, curVw, curVh, yRatio).x;
        },
        y: () => {
          const { curVw, curVh, focusZoom, pullZoom, yRatio } = getMetrics();
          const zoom =
            mode === "focus"
              ? focusZoom
              : mode === "pull"
                ? pullZoom
                : pullZoom * 1.04;
          return camTo(node, zoom, curVw, curVh, yRatio).y;
        },
        scale: () => {
          const { focusZoom, pullZoom } = getMetrics();
          return mode === "focus"
            ? focusZoom
            : mode === "pull"
              ? pullZoom
              : pullZoom * 1.04;
        },
      });

      const buildTimeline = (isDesktop: boolean) => {
        const { curVw, curVh, focusZoom, yRatio } = getMetrics();

        // Initial camera locked on Map 1 (fully lit, others dimmed to 15%)
        gsap.set(world, camTo(BOARD_NODES[0], focusZoom, curVw, curVh, yRatio));
        gsap.set(tiltWrap, { rotation: -0.8 });
        gsap.set(stopEls, { opacity: (idx) => (idx === 0 ? 1 : 0.14) });
        gsap.set(pinEls, { scale: (idx) => (idx === 0 ? 1 : 0) });
        gsap.set([...roadGlows, ...roadBases, ...roadCores], { drawSVG: "0%" });
        if (traveller) gsap.set(traveller, { autoAlpha: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: isDesktop ? "+=5200" : "+=2000",
            pin: true,
            scrub: 1.2,
            anticipatePin: isDesktop ? 1 : 0,
            refreshPriority: 2,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              const m = getMetrics();
              gsap.set(
                world,
                camTo(BOARD_NODES[0], m.focusZoom, m.curVw, m.curVh, m.yRatio)
              );
            },
            onRefresh: (self) => {
              if (self.progress === 0) {
                const m = getMetrics();
                gsap.set(
                  world,
                  camTo(BOARD_NODES[0], m.focusZoom, m.curVw, m.curVh, m.yRatio)
                );
              }
            },
          },
        });

        BOARD_NODES.forEach((node, i) => {
          const nextNode = BOARD_NODES[i + 1];
          const stopEl = stopEls[i];
          const nextEl = stopEls[i + 1];
          const nextPin = pinEls[i + 1];

          // 1. Activate current stop in HUD before pulling back (no opacity flicker)
          tl.call(() => setActiveStop(i + 1));

          if (!nextNode || !nextEl) {
            // Final stop hold
            tl.to(stopEl, { opacity: 1, duration: 0.5 });
            return;
          }

          const roadPaths = [roadGlows[i], roadBases[i], roadCores[i]].filter(Boolean);
          const midNode: BoardNode = {
            ...node,
            left: (node.left + nextNode.left) / 2,
            top: (node.top + nextNode.top) / 2,
          };

          // 2. Pull back camera so route ahead opens up
          tl.to(
            world,
            {
              ...dynamicCam(node, "pull"),
              duration: 0.9,
              ease: "power2.inOut",
            }
          )
            .to(
              tiltWrap,
              {
                rotation: i % 2 === 0 ? 0.55 : -0.55,
                duration: 0.9,
                ease: "sine.inOut",
              },
              "<"
            );

          // 3. Draw glowing road + glide camera along route
          if (traveller) {
            tl.to(traveller, { autoAlpha: 1, duration: 0.15 }, "<");
          }

          tl.to(roadPaths, {
            drawSVG: "100%",
            duration: 1.8,
            ease: "none",
          })
            .to(
              world,
              {
                ...dynamicCam(midNode, "mid"),
                duration: 1.45,
                ease: "sine.inOut",
              },
              "<"
            );

          if (traveller) {
            tl.to(
              traveller,
              {
                motionPath: {
                  path: `#${BOARD_ROADS[i].id}-guide`,
                  align: `#${BOARD_ROADS[i].id}-guide`,
                  alignOrigin: [0.5, 0.5],
                },
                duration: 1.8,
                ease: "none",
              },
              "<"
            );
          }

          // 4. Push in on next map, dim old map, light up next map & pop pin
          tl.to(
            world,
            {
              ...dynamicCam(nextNode, "focus"),
              duration: 1.4,
              ease: "power2.inOut",
            },
            ">-0.5"
          )
            .to(
              tiltWrap,
              {
                rotation: i % 2 === 0 ? -0.45 : 0.45,
                duration: 1.4,
                ease: "sine.inOut",
              },
              "<"
            )
            .to(stopEl, { opacity: 0.14, duration: 0.6 }, "<")
            .to(nextEl, { opacity: 1, duration: 0.6 }, "<")
            .call(() => setActiveStop(i + 2), undefined, "<0.35");

          if (nextPin) {
            tl.to(
              nextPin,
              { scale: 1, duration: 0.45, ease: "back.out(2.2)" },
              "<0.35"
            );
          }
        });
      };

      mm.add("(min-width: 1024px)", () => buildTimeline(true));
      mm.add("(max-width: 1023px)", () => buildTimeline(false));

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [simplifyMotion] }
  );

  const activeNode = BOARD_NODES[activeStop - 1] ?? BOARD_NODES[0];

  return (
    <section
      ref={sectionRef}
      id="journey-map"
      aria-label="Shambhala Evidence Board Trail"
      className="relative h-[100svh] w-full overflow-hidden bg-[#080B07] text-ivory select-none"
    >
      {/* Static Tactical Background Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(201,178,139,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,178,139,0.12) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* Handheld Tilt Wrapper + 3000x2000 World Camera Plane */}
      <div
        ref={tiltRef}
        className="absolute inset-0 will-change-transform"
        style={{ transformOrigin: "50% 50%" }}
      >
        <div
          ref={worldRef}
          className="relative will-change-transform"
          style={{
            width: `${BOARD_W}px`,
            height: `${BOARD_H}px`,
            transformOrigin: "0 0",
          }}
        >
          {/* Connecting Roads & Topographic Markers SVG */}
          <svg
            viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
            width={BOARD_W}
            height={BOARD_H}
            fill="none"
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            {/* Subtle background expedition contours */}
            <circle cx="570" cy="560" r="360" stroke="#C9B28B" strokeOpacity="0.08" strokeDasharray="8 14" />
            <circle cx="1290" cy="1300" r="410" stroke="#C9B28B" strokeOpacity="0.08" strokeDasharray="8 14" />
            <circle cx="2078" cy="590" r="370" stroke="#C9B28B" strokeOpacity="0.08" strokeDasharray="8 14" />
            <circle cx="2650" cy="1370" r="390" stroke="#C9B28B" strokeOpacity="0.08" strokeDasharray="8 14" />

            {/* Faint unlit trail guide */}
            {BOARD_ROADS.map((road) => (
              <path
                key={`${road.id}-ghost`}
                d={road.d}
                stroke="#2E3D2E"
                strokeOpacity="0.55"
                strokeWidth="12"
                strokeDasharray="14 14"
                strokeLinecap="round"
              />
            ))}

            {/* Layered Baked-In Glow Roads (zero runtime blur filter cost) */}
            {BOARD_ROADS.map((road) => (
              <g key={road.id}>
                <path
                  data-eb-road-glow
                  d={road.d}
                  stroke="#F57C00"
                  strokeOpacity="0.22"
                  strokeWidth="30"
                  strokeLinecap="round"
                />
                <path
                  id={`${road.id}-guide`}
                  data-eb-road-base
                  d={road.d}
                  stroke="#677D56"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  data-eb-road-core
                  d={road.d}
                  stroke="#FF9D2E"
                  strokeWidth="3.5"
                  strokeDasharray="12 10"
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* Glowing Traveller Marker */}
            <g data-eb-traveller>
              <circle r="22" fill="#F57C00" fillOpacity="0.25" />
              <circle r="9" fill="#F57C00" stroke="#F8F6EF" strokeWidth="3" />
            </g>
          </svg>

          {/* 4 Pinned Map Dossier Blocks */}
          {BOARD_NODES.map((node) => (
            <div
              key={node.activity.id}
              data-eb-stop
              style={{
                left: `${node.left}px`,
                top: `${node.top}px`,
                width: `${node.width}px`,
                height: `${node.height}px`,
                transform: `rotate(${node.tiltDeg}deg)`,
              }}
              className="absolute"
            >
              {/* Tactical Push-Pin */}
              <div
                data-eb-pin
                aria-hidden="true"
                className="absolute -top-3.5 left-1/2 z-20 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full border-2 border-ivory bg-orange shadow-lg"
              >
                <span className="h-2 w-2 rounded-full bg-charcoal" />
              </div>

              <Link
                href={`/adventures/${node.activity.slug}`}
                data-cursor="EXPLORE"
                aria-label={`Open ${node.activity.name}`}
                className={`group relative flex h-full w-full flex-col justify-between overflow-hidden border-2 border-sand/35 bg-[#121810] shadow-[0_28px_70px_rgba(0,0,0,0.85)] transition-colors hover:border-orange ${
                  node.noOverlay ? "p-0" : "p-6"
                }`}
              >
                <Image
                  src={node.imageSrc ?? node.activity.heroImage.src}
                  alt={node.activity.heroImage.alt}
                  fill
                  sizes="480px"
                  className={`object-cover transition-transform duration-700 group-hover:scale-105 ${
                    node.noOverlay
                      ? "opacity-100"
                      : "opacity-55 group-hover:opacity-75"
                  }`}
                />
                {node.noOverlay ? (
                  <div className="relative z-10 mt-auto flex items-end justify-between gap-3 bg-gradient-to-t from-charcoal/90 via-charcoal/55 to-transparent px-4 pt-8 pb-3.5">
                    <p className="font-display text-2xl font-extrabold uppercase leading-none tracking-tight text-ivory">
                      {node.footerTitle ?? node.activity.shortTitle}
                    </p>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-sand group-hover:text-orange transition-colors">
                      Explore →
                    </span>
                  </div>
                ) : (
                  <>
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#090D08] via-[#0F150E]/60 to-[#090D08]/80"
                    />

                    {/* Corner reticles */}
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 border border-orange/50 bg-charcoal/80 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-orange">
                        <Crosshair className="h-3 w-3" />
                        {node.zoneTag}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center border border-sand/30 bg-charcoal/80 text-ivory group-hover:border-orange group-hover:bg-orange group-hover:text-charcoal transition-colors">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2">
                      <h3 className="font-display text-4xl font-extrabold uppercase leading-none text-ivory group-hover:text-orange transition-colors">
                        {node.activity.name}
                      </h3>
                      <p className="text-sm leading-snug text-ivory/80">
                        {node.activity.tagline}
                      </p>
                      <span className="inline-flex items-center gap-1.5 pt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-sand">
                        View Activity →
                      </span>
                    </div>
                  </>
                )}
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Static Cinematic Vignette & Grain Overlays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(5,7,5,0.88)_100%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 sh-grain opacity-60" />

      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-20 z-20 mx-auto flex max-w-[1440px] items-start justify-between gap-3 px-5 sm:top-24 sm:px-8 lg:px-12 [@media(max-height:540px)]:top-16">
        <div className="min-w-0 flex-1">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-orange sm:text-[11px]">
            Grounds Map
          </span>
          <p className="mt-1 font-display text-lg font-extrabold uppercase leading-tight tracking-tight text-ivory sm:text-3xl">
            {activeNode.activity.name}
          </p>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="border border-sand/25 bg-charcoal/80 px-3 py-1.5 backdrop-blur-sm text-right">
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-sand/75">
              Zone
            </span>
            <span className="font-mono text-xs font-bold text-orange">
              0{activeStop} / 0{BOARD_NODES.length}
            </span>
          </div>
          <Link
            href={`/adventures/${activeNode.activity.slug}`}
            className="inline-flex items-center gap-1.5 bg-orange px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-charcoal hover:bg-orange-bright transition-colors sm:px-4 sm:py-2.5 sm:text-[11px] sm:tracking-[0.16em]"
          >
            <span className="sm:hidden">Open</span>
            <span className="hidden sm:inline">Open {activeNode.activity.shortTitle}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Bottom HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-20 font-mono text-[10px] uppercase tracking-[0.2em] text-sand/75 sm:px-24 lg:px-24">
        <span className="hidden lg:inline">Scroll along the trail · Tap a card to open</span>
        <button
          type="button"
          onClick={handleSkipSection}
          className="pointer-events-auto mx-auto lg:mx-0 inline-flex min-h-[38px] items-center gap-1 border border-sand/20 bg-charcoal/85 px-3.5 py-1.5 text-[9px] tracking-[0.18em] text-sand/80 backdrop-blur-sm transition-colors hover:border-orange/50 hover:text-ivory cursor-pointer"
        >
          Skip this section ↓
        </button>
        {siteConfig.location.mapsUrl ? (
          <a
            href={siteConfig.location.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto hidden sm:inline-flex items-center gap-1 text-orange hover:underline"
          >
            Near Shambhala Farms, Palghar
            <ArrowUpRight className="h-3 w-3" />
          </a>
        ) : (
          <span className="hidden sm:inline text-orange">Near Shambhala Farms, Palghar</span>
        )}
      </div>
    </section>
  );
}
