import React from "react";
import Link from "next/link";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export function FloatingSocialActions() {
  const whatsAppUrl = getWhatsAppUrl(
    "Hi Shambhala Adventures, I would like to enquire about visiting Palghar."
  );
  const instagramUrl = siteConfig.social.instagram;

  return (
    <>
      {/* Floating Instagram (Bottom-Left) */}
      {instagramUrl ? (
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow Shambhala Adventures on Instagram"
          title="Instagram"
          className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-30 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-[0_10px_28px_rgba(0,0,0,0.38)] ring-1 ring-white/20 transition-transform duration-200 hover:scale-110 sm:bottom-[max(1.75rem,env(safe-area-inset-bottom))] sm:left-[max(1.75rem,env(safe-area-inset-left))] sm:h-13 sm:w-13"
        >
          <InstagramIcon className="h-6 w-6" />
        </a>
      ) : (
        <Link
          href="/gallery"
          aria-label="View Shambhala Adventures Gallery (Instagram link not yet configured)"
          title="Instagram"
          className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-30 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-[0_10px_28px_rgba(0,0,0,0.38)] ring-1 ring-white/20 transition-transform duration-200 hover:scale-110 sm:bottom-[max(1.75rem,env(safe-area-inset-bottom))] sm:left-[max(1.75rem,env(safe-area-inset-left))] sm:h-13 sm:w-13"
        >
          <InstagramIcon className="h-6 w-6" />
        </Link>
      )}

      {/* Floating WhatsApp (Bottom-Right) */}
      {whatsAppUrl && (
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Shambhala Adventures on WhatsApp"
          title="WhatsApp"
          className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(0,0,0,0.38)] ring-1 ring-white/20 transition-transform duration-200 hover:scale-110 sm:bottom-[max(1.75rem,env(safe-area-inset-bottom))] sm:right-[max(1.75rem,env(safe-area-inset-right))] sm:h-13 sm:w-13"
        >
          <WhatsAppIcon className="h-6 w-6" />
        </a>
      )}
    </>
  );
}

function InstagramIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
