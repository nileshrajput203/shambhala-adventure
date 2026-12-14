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
    imageSrc: "/images/cricket-poster.jpg",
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
  vh: number
) {
  const cx = node.left + node.width / 2;
  const cy = node.top + node.height / 2;
  return {
    x: vw / 2 - cx * zoom,
    y: vh / 2 - cy * zoom,
    scale: zoom,
  };
}

export function MapTrailSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const [activeStop, setActiveStop] = useState(1);
  const reducedMotion = usePrefersReducedMotion();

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

      const mm = gsap.matchMedia();

      const buildDesktopTimeline = () => {
        const curVw = window.innerWidth;
        const curVh = window.innerHeight;

        if (reducedMotion) {
          const fitZoom = Math.min((curVw * 0.9) / BOARD_W, (curVh * 0.78) / BOARD_H);
          gsap.set(world, {
            x: (curVw - BOARD_W * fitZoom) / 2,
            y: (curVh - BOARD_H * fitZoom) / 2,
            scale: fitZoom,
          });
          gsap.set(stopEls, { opacity: 1 });
          gsap.set([...roadGlows, ...roadBases, ...roadCores], { drawSVG: "100%" });
          return;
        }

        const focusZoom = Math.min(1.26, (curVw * 0.42) / 460, (curVh * 0.68) / 500);
        const pullZoom = 0.56;

        // Initial camera locked on Map 1 (fully lit, others dimmed to 15%)
        gsap.set(world, camTo(BOARD_NODES[0], focusZoom, curVw, curVh));
        gsap.set(tiltWrap, { rotation: -0.8 });
        gsap.set(stopEls, { opacity: (idx) => (idx === 0 ? 1 : 0.14) });
        gsap.set(pinEls, { scale: (idx) => (idx === 0 ? 1 : 0) });
        gsap.set([...roadGlows, ...roadBases, ...roadCores], { drawSVG: "0%" });
        if (traveller) gsap.set(traveller, { autoAlpha: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=3400",
            pin: true,
            scrub: 0.45,
            anticipatePin: 1,
            refreshPriority: 2,
            invalidateOnRefresh: true,
          },
        });

        BOARD_NODES.forEach((node, i) => {
          const nextNode = BOARD_NODES[i + 1];
          const stopEl = stopEls[i];
          const nextEl = stopEls[i + 1];
          const nextPin = pinEls[i + 1];

          // 1. Blink / flicker active map before pulling back
          tl.call(() => setActiveStop((prev) => (prev === i + 1 ? prev : i + 1)))
            .to(stopEl, {
              opacity: 0.35,
              repeat: 3,
              yoyo: true,
              duration: 0.11,
              ease: "none",
            });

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
              ...camTo(node, pullZoom, curVw, curVh),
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
                ...camTo(midNode, pullZoom * 1.04, curVw, curVh),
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
              ...camTo(nextNode, focusZoom, curVw, curVh),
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
            .to(nextEl, { opacity: 1, duration: 0.6 }, "<");

          if (nextPin) {
            tl.to(
              nextPin,
              { scale: 1, duration: 0.45, ease: "back.out(2.2)" },
              "<0.35"
            );
          }
        });
      };

      mm.add("(min-width: 1024px)", () => buildDesktopTimeline());
      mm.add("(max-width: 1023px)", () => {
        const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());
        return () => window.cancelAnimationFrame(raf);
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const activeNode = BOARD_NODES[activeStop - 1] ?? BOARD_NODES[0];

  return (
    <div id="journey-map">
      <section
        ref={sectionRef}
        aria-label="Shambhala Evidence Board Trail"
        className="relative bg-[#080B07] py-14 text-ivory select-none sm:py-16 lg:h-[100svh] lg:overflow-hidden lg:py-0"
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

      {/* Mobile & Tablet Static Cards View (Zero Pinning, Zero Animation) */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-orange">
              Grounds Map · Palghar
            </span>
            <h2 className="mt-1.5 display-section font-extrabold text-ivory">
              Four Outdoor Arenas
            </h2>
          </div>
          {siteConfig.location.mapsUrl && (
            <a
              href={siteConfig.location.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-orange hover:underline sm:self-auto"
            >
              Near Shambhala Farms, Palghar
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {BOARD_NODES.map((node, idx) => (
            <Link
              key={node.activity.id}
              href={`/adventures/${node.activity.slug}`}
              className="group relative block overflow-hidden border border-sand/25 bg-[#121810]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image
                  src={node.imageSrc ?? node.activity.heroImage.src}
                  alt={node.activity.heroImage.alt}
                  fill
                  sizes="(max-width: 640px) 92vw, 46vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#080B07] via-[#080B07]/35 to-transparent"
                />
                <span className="absolute top-3.5 left-3.5 border border-orange/50 bg-charcoal/85 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-orange">
                  0{idx + 1} · {node.footerTitle ?? node.activity.shortTitle}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <h3 className="font-display text-2xl font-extrabold uppercase leading-none text-ivory">
                    {node.activity.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-snug text-ivory/80">
                    {node.activity.tagline}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-orange">
                    Explore Arena
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Desktop Trail Map & Pinned Camera View */}
      <div className="hidden lg:block lg:h-full lg:w-full">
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
                className={`group relative flex h-full w-full flex-col justify-between overflow-hidden border-2 border-sand/35 bg-[#121810] shadow-xl transition-colors hover:border-orange ${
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
      <div className="pointer-events-none absolute inset-x-0 top-20 z-20 mx-auto flex max-w-[1440px] items-start justify-between px-5 sm:top-24 sm:px-8 lg:px-12">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-orange sm:text-[11px]">
            Grounds Map
          </span>
          <p className="mt-1 font-display text-xl font-extrabold uppercase tracking-tight text-ivory sm:text-3xl">
            {activeNode.activity.name}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <div className="border border-sand/25 bg-charcoal/90 px-3 py-1.5 text-right">
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-sand/75">
              Zone
            </span>
            <span className="font-mono text-xs font-bold text-orange">
              0{activeStop} / 0{BOARD_NODES.length}
            </span>
          </div>
          <Link
            href={`/adventures/${activeNode.activity.slug}`}
            className="hidden sm:inline-flex items-center gap-1.5 bg-orange px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal hover:bg-orange-bright transition-colors"
          >
            Open {activeNode.activity.shortTitle}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Bottom HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-5 font-mono text-[10px] uppercase tracking-[0.2em] text-sand/75 sm:px-8 lg:px-12">
        <span className="hidden md:inline">Scroll along the trail · Tap a card to open</span>
        <button
          type="button"
          onClick={handleSkipSection}
          className="pointer-events-auto mx-auto md:mx-0 inline-flex items-center gap-1 border border-sand/15 bg-charcoal/50 px-2.5 py-1 text-[9px] tracking-[0.18em] text-sand/45 transition-colors hover:border-sand/35 hover:text-ivory/80 cursor-pointer"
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
      </div>
      </section>
    </div>
  );
}
