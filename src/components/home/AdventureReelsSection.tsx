"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Film, Volume2, VolumeX } from "lucide-react";
import { reelsCollection } from "@/config/media";
import { SplitTextReveal, usePrefersReducedMotion } from "@/components/motion/GsapEngine";
import { useIsLowPowerDevice } from "@/lib/deviceTier";
import { useComingSoonModal } from "@/components/ui/ComingSoonModalContext";
import { AutoPlayVideo } from "@/components/ui/AutoPlayVideo";

const DISPLAY_REELS = reelsCollection.slice(0, 5);

export function AdventureReelsSection() {
  const [unmutedId, setUnmutedId] = useState<string | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const centerCardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const lowPower = useIsLowPowerDevice();
  const { openComingSoon } = useComingSoonModal();

  // Center the popped middle reel (Inside Shambhala) on mobile/tablet on initial mount
  useEffect(() => {
    const row = rowRef.current;
    const center = centerCardRef.current;
    if (!row || !center) return;

    const centerIfScrollable = () => {
      if (row.scrollWidth > row.clientWidth + 4) {
        row.scrollLeft = Math.max(
          0,
          center.offsetLeft - row.clientWidth / 2 + center.offsetWidth / 2
        );
      }
    };

    const rafId = window.requestAnimationFrame(centerIfScrollable);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      aria-label="Adventure Reels"
      className="overflow-hidden bg-ivory py-16 text-charcoal sm:py-24 lg:py-28 sh-topo-light"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-orange">
              <Film className="h-3.5 w-3.5" />
              Grounds In Motion
            </span>
            <SplitTextReveal
              text="Catch The Action Before You Visit."
              as="h2"
              className="mt-3 display-section font-extrabold text-charcoal"
            />
          </div>

          <Link
            href="/gallery"
            className="inline-flex h-11 items-center gap-2 self-start border border-olive/25 bg-ivory px-5 text-xs font-bold uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-orange hover:bg-orange sm:self-auto"
          >
            View Gallery
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Full-bleed 5-Card 9:16 Showcase (swipeable snap row centered on middle reel on mobile/tablet, 5-col grid on desktop) */}
      <div
        ref={rowRef}
        className="mt-10 flex w-full items-center gap-3 overflow-x-auto snap-x snap-mandatory px-5 py-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-12 sm:gap-4 sm:px-8 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 lg:py-0 lg:gap-4 xl:gap-5"
      >
          {DISPLAY_REELS.map((reel, idx) => {
            const isCenter = idx === 2;
            const isMuted = unmutedId !== reel.id;

            if (reel.videoSrc) {
              return (
                <div
                  key={reel.id}
                  ref={isCenter ? centerCardRef : undefined}
                  className={`group relative aspect-[9/16] w-[54vw] shrink-0 snap-center overflow-hidden rounded-2xl bg-charcoal sm:w-[34vw] lg:w-full ${
                    isCenter
                      ? "z-10 scale-[1.04] shadow-[0_24px_60px_-15px_rgba(11,11,11,0.38)] ring-1 ring-charcoal/20 sm:scale-[1.06]"
                      : "border border-charcoal/15 shadow-lg"
                  }`}
                >
                  <AutoPlayVideo
                    src={reel.videoSrc}
                    poster={reel.poster}
                    autoPlay={!reducedMotion && !lowPower}
                    muted={isMuted}
                    preload="none"
                    ariaLabel={reel.title}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => setUnmutedId(isMuted ? reel.id : null)}
                    aria-label={isMuted ? "Unmute video" : "Mute video"}
                    className="absolute right-3 bottom-3 flex h-11 w-11 items-center justify-center rounded-full bg-charcoal/75 text-ivory backdrop-blur-sm transition-colors hover:bg-orange hover:text-charcoal cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              );
            }

            return (
              <button
                key={reel.id}
                type="button"
                onClick={() =>
                  openComingSoon({
                    activity: reel.tag,
                    source: `reel_coming_soon_${reel.id}`,
                  })
                }
                aria-label={`${reel.tag} video coming soon`}
                className={`group relative aspect-[9/16] w-[54vw] shrink-0 snap-center overflow-hidden rounded-2xl border border-ivory/20 bg-charcoal-card/85 text-center cursor-pointer transition-colors hover:border-orange/60 sm:w-[34vw] lg:w-full ${
                  isCenter
                    ? "z-10 scale-[1.04] shadow-[0_24px_60px_-15px_rgba(11,11,11,0.38)] sm:scale-[1.06]"
                    : "shadow-lg"
                }`}
              >
                {/* Ambient refracted colour blobs behind glass pane (desktop GPU only) */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-10 hidden md:block ${
                    idx % 2 === 0 ? "-left-10" : "-right-10"
                  } h-40 w-40 rounded-full bg-orange/25 blur-3xl transition-transform duration-700 group-hover:scale-125`}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-12 hidden md:block ${
                    idx % 2 === 0 ? "-right-8" : "-left-8"
                  } h-44 w-44 rounded-full bg-olive/70 blur-3xl`}
                />

                {/* Frosted glass blur layer */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-ivory/[0.06] bg-gradient-to-br from-ivory/[0.12] via-ivory/[0.03] to-transparent backdrop-blur-md md:backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                />

                <div className="relative z-10 flex h-full flex-col items-center justify-center p-4">
                  <span className="border border-ivory/25 bg-ivory/10 px-4 py-2 font-display text-xl font-extrabold uppercase tracking-[0.08em] text-ivory backdrop-blur-md transition-colors group-hover:border-orange/60 group-hover:text-orange sm:text-2xl">
                    Coming Soon
                  </span>
                </div>
              </button>
            );
          })}
      </div>
    </section>
  );
}
