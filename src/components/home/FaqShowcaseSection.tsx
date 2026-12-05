"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { homeShowcaseFaqs as showcaseFaqs } from "@/config/faqs";

export function FaqShowcaseSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="faqs"
      className="relative scroll-mt-20 overflow-hidden bg-[#0C150C] py-20 text-ivory sm:py-28"
    >
      {/* Subtle forest ambient fade + tactile grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_55%,rgba(31,42,31,0.55),transparent_65%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 sh-noise" />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Centered Header */}
        <div className="mx-auto max-w-xl text-center">
          <h2 className="display-section !normal-case font-extrabold text-ivory">
            FAQs
          </h2>
          <p className="mt-2.5 text-sm text-ivory/75 sm:text-base">
            Quick answers to common questions.
          </p>
        </div>

        {/* Visual Left + Rounded Accordion Cards Right */}
        <div className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* Atmospheric Left Portrait emerging through soft mist/clouds with zero visible corners */}
          <div className="relative mx-auto my-4 w-full max-w-sm sm:max-w-md lg:col-span-5 lg:my-0 lg:max-w-none lg:-ml-4">
            {/* Soft back mist glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-16 bg-[radial-gradient(closest-side,rgba(46,66,46,0.48),rgba(24,38,24,0.18)_55%,transparent_100%)]"
            />

            <div className="relative aspect-[4/5] w-full scale-[1.08] sm:scale-[1.12] lg:scale-[1.18]">
              {/* Strictly elliptical mask reaching 0 opacity well inside bounds so edges/corners never show */}
              <div
                className="relative h-full w-full overflow-hidden"
                style={{
                  maskImage:
                    "radial-gradient(ellipse 44% 43% at 50% 44%, #000 24%, rgba(0,0,0,0.72) 52%, rgba(0,0,0,0.14) 76%, transparent 88%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 44% 43% at 50% 44%, #000 24%, rgba(0,0,0,0.72) 52%, rgba(0,0,0,0.14) 76%, transparent 88%)",
                }}
              >
                <Image
                  src="/images/faq-paintball-portrait.jpg"
                  alt="Paintball player in protective full-face mask at Shambhala Adventures"
                  fill
                  sizes="(max-width: 1024px) 95vw, 46vw"
                  className="scale-110 object-cover object-[42%_center]"
                />
              </div>

              {/* Seamless radial cloud/mist wisps (fade to 100% transparent before their edges) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-10 bottom-2 h-52 w-64 bg-[radial-gradient(closest-side,rgba(36,54,36,0.38),transparent_100%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 top-1/4 h-56 w-56 bg-[radial-gradient(closest-side,rgba(44,64,44,0.32),transparent_100%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 inset-x-0 mx-auto h-44 w-5/6 bg-[radial-gradient(closest-side,rgba(201,178,139,0.06),rgba(32,48,32,0.28)_45%,transparent_100%)]"
              />
            </div>
          </div>

          {/* Stacked Rounded Question Pills */}
          <div className="relative z-10 lg:col-span-7 space-y-3.5">
            {showcaseFaqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border transition-colors ${
                    isOpen
                      ? "border-orange/45 bg-[#152215]"
                      : "border-ivory/10 bg-[#111C11]/90 hover:border-sand/30"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left sm:px-6 sm:py-5 cursor-pointer"
                  >
                    <span className="text-base font-medium text-ivory sm:text-lg">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center transition-colors ${
                        isOpen ? "text-orange" : "text-ivory/80"
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="h-5 w-5" />
                      ) : (
                        <Plus className="h-5 w-5" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 text-sm leading-relaxed text-ivory/75 sm:px-6 sm:text-base">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-2 flex justify-end">
              <Link
                href="/faq"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-sand/80 hover:text-orange transition-colors"
              >
                See all FAQs
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
