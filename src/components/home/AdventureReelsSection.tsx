"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Film, Volume2, VolumeX } from "lucide-react";
import { reelsCollection } from "@/config/media";
import { SplitTextReveal, usePrefersReducedMotion } from "@/components/motion/GsapEngine";
import { useComingSoonModal } from "@/components/ui/ComingSoonModalContext";
import { AutoPlayVideo } from "@/components/ui/AutoPlayVideo";
import { useOpeningStatus } from "@/components/ui/OpeningStatus";

const DISPLAY_REELS = reelsCollection.slice(0, 5);

export function AdventureReelsSection() {
  const [unmutedId, setUnmutedId] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { openComingSoon } = useComingSoonModal();
  const opening = useOpeningStatus();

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

      {/* Full-bleed 5-Card 9:16 Grid touching side walls (no side scrolling, no text overlays) */}
      <div className="mt-10 grid w-full grid-cols-2 items-center gap-3 sm:mt-12 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-4 xl:gap-5">
          {DISPLAY_REELS.map((reel, idx) => {
            const isCenter = idx === 2;
            const responsiveVisibility =
              idx === 0 || idx === 4 ? "sm:hidden lg:block" : "";
            const mobileHideFifth = idx === 4 ? "hidden" : "";
            const isMuted = unmutedId !== reel.id;

            if (reel.videoSrc) {
              return (
                <div
                  key={reel.id}
                  className={`group relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-charcoal ${mobileHideFifth} ${responsiveVisibility} ${
                    isCenter
                      ? "shadow-[0_24px_60px_-15px_rgba(11,11,11,0.38)] ring-1 ring-charcoal/20 sm:scale-[1.06] sm:z-10"
                      : "border border-charcoal/15 shadow-lg"
                  }`}
                >
                  <AutoPlayVideo
                    src={reel.videoSrc}
                    poster={reel.poster}
                    autoPlay={!reducedMotion}
                    muted={isMuted}
                    preload="none"
                    ariaLabel={reel.title}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => setUnmutedId(isMuted ? reel.id : null)}
                    aria-label={isMuted ? "Unmute video" : "Mute video"}
                    className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-charcoal/85 text-ivory transition-colors hover:bg-orange hover:text-charcoal cursor-pointer"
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
                className={`group relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-ivory/20 bg-charcoal-card/85 text-center cursor-pointer transition-colors hover:border-orange/60 ${mobileHideFifth} ${responsiveVisibility} ${
                  isCenter
                    ? "shadow-[0_24px_60px_-15px_rgba(11,11,11,0.38)] sm:scale-[1.06] sm:z-10"
                    : "shadow-lg"
                }`}
              >
                {/* Ambient radial colour glow (zero runtime blur filter cost) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                  style={{
                    background:
                      idx % 2 === 0
                        ? "radial-gradient(circle at 12% 8%, rgba(245,124,0,0.22), transparent 52%), radial-gradient(circle at 88% 92%, rgba(31,42,31,0.65), transparent 58%), linear-gradient(135deg, rgba(248,246,239,0.11), rgba(248,246,239,0.02))"
                        : "radial-gradient(circle at 88% 8%, rgba(245,124,0,0.22), transparent 52%), radial-gradient(circle at 12% 92%, rgba(31,42,31,0.65), transparent 58%), linear-gradient(135deg, rgba(248,246,239,0.11), rgba(248,246,239,0.02))",
                  }}
                />

                <div className="relative z-10 flex h-full flex-col items-center justify-center p-4">
                  <span className="border border-ivory/25 bg-charcoal/75 px-4 py-2 font-display text-xl font-extrabold uppercase tracking-[0.08em] text-ivory transition-colors group-hover:border-orange/60 group-hover:text-orange sm:text-2xl">
                    {opening.isOpen ? "Dropping Soon" : `Opening ${opening.shortLabel}`}
                  </span>
                </div>
              </button>
            );
          })}
      </div>
    </section>
  );
}
