"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { MediaAsset } from "@/config/media";

interface LightboxModalProps {
  items: MediaAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate((activeIndex + 1) % items.length);
      if (e.key === "ArrowLeft")
        onNavigate((activeIndex - 1 + items.length) % items.length);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [activeIndex, items.length, onClose, onNavigate]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const active = items[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gallery Image Preview"
      className="fixed inset-0 z-[100] flex h-dvh flex-col justify-between overflow-y-auto bg-charcoal/96 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-lg sm:p-8 sm:pb-[max(2rem,env(safe-area-inset-bottom))]"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-sand">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(items.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="inline-flex h-11 w-11 items-center justify-center border border-sand/25 text-ivory transition-colors hover:border-orange hover:text-orange cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Media */}
      <div className="relative mx-auto my-4 flex h-[60dvh] max-h-[68dvh] w-full max-w-6xl shrink-0 items-center justify-center sm:h-[68dvh]">
        <Image
          src={active.src}
          alt={active.alt}
          fill
          sizes="(max-width: 768px) 95vw, 80vw"
          className="object-contain"
          priority
        />
      </div>

      {/* Bottom Controls + Caption */}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 border-t border-sand/15 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-ivory">{active.alt}</p>
          <p className="mt-0.5 font-mono text-[11px] text-sand/80">{active.caption}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
            aria-label="Previous image"
            className="inline-flex h-11 w-11 items-center justify-center border border-sand/25 text-ivory hover:border-orange hover:text-orange cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate((activeIndex + 1) % items.length)}
            aria-label="Next image"
            className="inline-flex h-11 w-11 items-center justify-center border border-sand/25 text-ivory hover:border-orange hover:text-orange cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
