"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { InstagramIcon } from "@/components/ui/InstagramIcon";

export function FloatingSocialActions() {
  const [footerVisible, setFooterVisible] = useState(false);

  const whatsAppUrl = getWhatsAppUrl(
    "Hi Shambhala Adventures, I would like to enquire about visiting Palghar."
  );
  const instagramUrl = siteConfig.social.instagram;

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { threshold: 0.08 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  // The footer carries its own social/contact links; floating buttons would
  // cover its columns (and FAQ / CTA content) on small screens.
  const state = footerVisible
    ? "pointer-events-none translate-y-3 opacity-0"
    : "translate-y-0 opacity-100";

  return (
    <>
      {/* Floating Instagram (Bottom-Left) — desktop only */}
      {instagramUrl ? (
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow Shambhala Adventures on Instagram"
          aria-hidden={footerVisible || undefined}
          tabIndex={footerVisible ? -1 : undefined}
          title="Instagram"
          className={`group fixed bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-[max(1.75rem,env(safe-area-inset-left))] z-30 hidden h-13 w-13 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-[0_10px_28px_rgba(0,0,0,0.38)] ring-1 ring-white/20 transition-all duration-300 hover:scale-110 lg:flex ${state}`}
        >
          <InstagramIcon className="h-6 w-6" />
        </a>
      ) : (
        <Link
          href="/gallery"
          aria-label="View Shambhala Adventures Gallery (Instagram link not yet configured)"
          aria-hidden={footerVisible || undefined}
          tabIndex={footerVisible ? -1 : undefined}
          title="Instagram"
          className={`group fixed bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-[max(1.75rem,env(safe-area-inset-left))] z-30 hidden h-13 w-13 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-[0_10px_28px_rgba(0,0,0,0.38)] ring-1 ring-white/20 transition-all duration-300 hover:scale-110 lg:flex ${state}`}
        >
          <InstagramIcon className="h-6 w-6" />
        </Link>
      )}

      {/* Floating WhatsApp (Bottom-Right) — desktop only */}
      {whatsAppUrl && (
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Shambhala Adventures on WhatsApp"
          aria-hidden={footerVisible || undefined}
          tabIndex={footerVisible ? -1 : undefined}
          title="WhatsApp"
          className={`group fixed bottom-[max(1.75rem,env(safe-area-inset-bottom))] right-[max(1.75rem,env(safe-area-inset-right))] z-30 hidden h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(0,0,0,0.38)] ring-1 ring-white/20 transition-all duration-300 hover:scale-110 lg:flex ${state}`}
        >
          <WhatsAppIcon className="h-6 w-6" />
        </a>
      )}
    </>
  );
}
