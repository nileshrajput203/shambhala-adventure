"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Crosshair } from "lucide-react";
import { phase1Activities } from "@/config/activities";
import { SplitTextReveal } from "@/components/motion/GsapEngine";
import { useComingSoonModal } from "@/components/ui/ComingSoonModalContext";
import { useOpeningStatus } from "@/components/ui/OpeningStatus";

export function ExploreAdventuresSection() {
  const [activeSlug, setActiveSlug] = useState<string>(phase1Activities[0].slug);
  const { openComingSoon } = useComingSoonModal();
  const opening = useOpeningStatus();

  const activeActivity =
    phase1Activities.find((a) => a.slug === activeSlug) ?? phase1Activities[0];

  return (
    <section
      id="adventures"
      className="relative border-t border-olive/10 bg-ivory py-14 text-charcoal sm:py-16 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-0 lg:pt-20 lg:pb-8 sh-topo-light"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col gap-4 border-b border-olive/20 pb-5 lg:flex-row lg:items-end lg:justify-between lg:gap-8 lg:pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-orange">
                Outdoor Arenas
              </span>
              <span className="inline-flex items-center gap-1.5 border border-orange/45 bg-charcoal px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-orange">
                <AlertTriangle className="h-3 w-3 animate-pulse" />
                {opening.badgeLabel}
              </span>
            </div>
            <SplitTextReveal
              text="Four Arenas in One Location."
              as="h2"
              className="mt-2 font-display text-3xl font-extrabold uppercase leading-[0.94] tracking-[-0.015em] text-charcoal sm:text-4xl lg:text-[2.6rem] xl:text-5xl"
            />
          </div>
          <div className="max-w-md space-y-2.5 lg:text-right">
            <p className="text-xs leading-relaxed text-olive/80 sm:text-sm">
              Play team paintball across wooden cover or test your focus at target shooting,
              archery, and bowling-machine cricket —{" "}
              {opening.isOpen ? "now open in Palghar." : `opening ${opening.dateLabel} in Palghar.`}
            </p>
            <div className="flex flex-wrap items-center gap-4 lg:justify-end">
              <button
                type="button"
                onClick={() =>
                  openComingSoon({
                    activity: "All Arenas & Café",
                    source: "explore_adventures_header",
                  })
                }
                className="inline-flex items-center gap-2 bg-orange px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-orange-bright transition-colors cursor-pointer"
              >
                Enquire Now
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <Link
                href="/adventures"
                className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal/80 hover:text-orange transition-colors"
              >
                See All Activities
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop Compact Editorial Index + Single-Viewport Dynamic Stage */}
        <div className="mt-6 grid gap-6 lg:mt-6 lg:grid-cols-12 lg:items-stretch lg:gap-8 xl:gap-10">
          {/* Interactive Activity List */}
          <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-olive/15 border-b border-olive/15">
            {phase1Activities.map((activity) => {
              const isActive = activity.slug === activeActivity.slug;
              return (
                <div
                  key={activity.id}
                  onMouseEnter={() => setActiveSlug(activity.slug)}
                  className={`group py-4 transition-colors lg:py-3.5 xl:py-4 ${
                    isActive ? "opacity-100" : "opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveSlug(activity.slug)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className={`font-mono text-xs font-bold shrink-0 ${
                            isActive ? "text-orange" : "text-olive/55"
                          }`}
                        >
                          {activity.indexLabel}
                        </span>
                        <h3
                          className={`font-display text-2xl font-extrabold uppercase tracking-tight transition-colors sm:text-3xl xl:text-[2.35rem] leading-none ${
                            isActive ? "text-orange" : "text-charcoal group-hover:text-olive"
                          }`}
                        >
                          {activity.name}
                        </h3>
                      </div>
                      <p className="mt-1 hidden truncate pl-7 text-xs text-olive/70 lg:block">
                        {activity.tagline}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openComingSoon({
                          activity: activity.name,
                          source: `explore_row_arrow_${activity.slug}`,
                        })
                      }
                      aria-label={`Enquire about ${activity.name}`}
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border transition-colors cursor-pointer xl:h-10 xl:w-10 ${
                        isActive
                          ? "border-orange bg-orange text-charcoal"
                          : "border-olive/25 text-charcoal hover:border-orange hover:text-orange"
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Mobile Accordion Details + Inline Blank Grey Preview */}
                  <div
                    className={`mt-4 space-y-3 overflow-hidden lg:hidden ${
                      isActive ? "block" : "hidden"
                    }`}
                  >
                    <p className="text-sm leading-relaxed text-olive/85">
                      {activity.summary}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activity.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="border border-olive/20 bg-sand-soft/35 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-olive"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openComingSoon({
                          activity: activity.name,
                          source: `explore_mobile_preview_${activity.slug}`,
                        })
                      }
                      aria-label={`Enquire about ${activity.name}`}
                      className="relative block aspect-[4/3] w-full overflow-hidden border border-olive/20 bg-[#D8D8D3] cursor-pointer"
                    />

                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          openComingSoon({
                            activity: activity.name,
                            source: `explore_item_enquire_${activity.slug}`,
                          })
                        }
                        className="inline-flex items-center gap-2 bg-orange px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-orange-bright transition-colors cursor-pointer"
                      >
                        Enquire Now
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                      <Link
                        href={`/adventures/${activity.slug}`}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-olive hover:text-orange transition-colors"
                      >
                        Explore {activity.shortTitle}
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Single-Screen Dynamic Stage */}
          <div className="hidden lg:flex lg:col-span-7 lg:flex-col lg:justify-between border border-olive/20 bg-ivory">
            <button
              type="button"
              onClick={() =>
                openComingSoon({
                  activity: activeActivity.name,
                  source: `explore_stage_${activeActivity.slug}`,
                })
              }
              data-cursor="ENQUIRE"
              className="group relative block h-[220px] xl:h-[260px] 2xl:h-[300px] w-full overflow-hidden border-b border-olive/20 bg-[#D8D8D3] text-left cursor-pointer"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/25 to-transparent"
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 border border-orange/50 bg-charcoal/85 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-orange">
                <AlertTriangle className="h-3 w-3 animate-pulse" />
                {opening.isOpen ? "Now Open" : `Opening ${opening.shortLabel}`}
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 xl:p-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-orange">
                    <Crosshair className="h-3.5 w-3.5" />
                    Arena {activeActivity.indexLabel} · {activeActivity.name}
                  </span>
                  <p className="mt-1 font-display text-2xl font-extrabold uppercase leading-tight text-ivory xl:text-3xl">
                    {activeActivity.tagline}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 bg-orange px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal transition-colors group-hover:bg-orange-bright">
                  Enquire Now
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>

            {/* Active Arena Details & Quick Actions */}
            <div className="flex flex-1 flex-col justify-between gap-3 p-4 xl:p-5">
              <div className="space-y-2.5">
                <p className="text-sm leading-relaxed text-olive/85">
                  {activeActivity.summary}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeActivity.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="border border-olive/20 bg-sand-soft/35 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-olive"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-olive/15 pt-3">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      openComingSoon({
                        activity: activeActivity.name,
                        source: `explore_item_enquire_${activeActivity.slug}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 bg-orange px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-orange-bright transition-colors cursor-pointer"
                  >
                    Enquire Now
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <Link
                    href={`/adventures/${activeActivity.slug}`}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-olive hover:text-orange transition-colors"
                  >
                    Explore {activeActivity.shortTitle}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <p className="hidden font-mono text-[10px] text-olive/60 xl:block">
                  {activeActivity.heroImage.caption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
