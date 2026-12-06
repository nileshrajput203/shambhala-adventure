"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X, MapPin } from "lucide-react";
import { gsap } from "gsap";
import { ShambhalaLogo } from "@/components/brand/ShambhalaLogo";
import { phase1Activities } from "@/config/activities";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { MagneticButton, usePrefersReducedMotion } from "@/components/motion/GsapEngine";
import { useComingSoonModal } from "@/components/ui/ComingSoonModalContext";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { InstagramIcon } from "@/components/ui/InstagramIcon";

const primaryLinks = [
  { label: "Home", href: "/" },
  { label: "Experiences", href: "/experiences" },
  { label: "Café & Garden", href: "/cafe-garden" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [dropdownPath, setDropdownPath] = useState<string | null>(null);
  const [mobilePath, setMobilePath] = useState<string | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { openComingSoon } = useComingSoonModal();
  const whatsAppUrl = getWhatsAppUrl(
    "Hi Shambhala Adventures, I would like to enquire about visiting Palghar."
  );
  const instagramUrl = siteConfig.social.instagram;

  const adventuresOpen = dropdownPath === pathname;
  const mobileOpen = mobilePath === pathname;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownPath(null);
        setMobilePath(null);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  // Lock body scroll & animate mobile drawer (only touch overflow when mobile drawer actually opens)
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (mobileMenuRef.current && !reducedMotion) {
      const items = mobileMenuRef.current.querySelectorAll("[data-mobile-item]");
      gsap.fromTo(
        mobileMenuRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: "power2.out" }
      );
      gsap.fromTo(
        items,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.045, ease: "power3.out" }
      );
    }

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen, reducedMotion]);

  const isAdventureActive = pathname.startsWith("/adventures");

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || pathname !== "/"
            ? "bg-charcoal/95 backdrop-blur-md border-b border-sand/15 py-3"
            : "bg-gradient-to-b from-charcoal/80 via-charcoal/35 to-transparent py-4 md:py-5"
        }`}
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 sm:px-8 lg:px-8 xl:px-10">
          {/* Left Navigation (Desktop) / Balance Spacer (Mobile) */}
          <div className="flex items-center">
            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-2 xl:gap-6 whitespace-nowrap">
              <Link
                href="/"
                className={`text-[11px] xl:text-xs font-semibold uppercase tracking-[0.08em] xl:tracking-[0.15em] transition-colors ${
                  pathname === "/" ? "text-orange" : "text-ivory/85 hover:text-ivory"
                }`}
              >
                Home
              </Link>

              {/* Adventures Dropdown */}
              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  aria-expanded={adventuresOpen}
                  aria-haspopup="true"
                  onClick={() => setDropdownPath(adventuresOpen ? null : pathname)}
                  className={`inline-flex items-center gap-1 text-[11px] xl:text-xs font-semibold uppercase tracking-[0.08em] xl:tracking-[0.15em] transition-colors cursor-pointer ${
                    isAdventureActive ? "text-orange" : "text-ivory/85 hover:text-ivory"
                  }`}
                >
                  Adventures
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      adventuresOpen ? "rotate-180 text-orange" : ""
                    }`}
                  />
                </button>

                {adventuresOpen && (
                  <div className="absolute left-0 top-full mt-4 w-[360px] border border-sand/20 bg-charcoal-card/98 p-4 shadow-2xl backdrop-blur-xl whitespace-normal">
                    <div className="mb-3 flex items-center justify-between border-b border-sand/15 pb-2.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">
                        Outdoor Arenas
                      </span>
                      <Link
                        href="/adventures"
                        onClick={() => setDropdownPath(null)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-orange hover:underline"
                      >
                        All Adventures
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                    <ul className="space-y-1">
                      {phase1Activities.map((activity) => (
                        <li key={activity.id}>
                          <Link
                            href={`/adventures/${activity.slug}`}
                            onClick={() => setDropdownPath(null)}
                            className={`group flex items-start justify-between p-2.5 transition-colors ${
                              pathname === `/adventures/${activity.slug}`
                                ? "bg-olive text-ivory"
                                : "hover:bg-olive/60 text-ivory/90"
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-orange">
                                  {activity.indexLabel}
                                </span>
                                <span className="text-sm font-semibold tracking-wide">
                                  {activity.name}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-ivory/60 line-clamp-1">
                                {activity.tagline}
                              </p>
                            </div>
                            <ArrowUpRight className="mt-0.5 h-4 w-4 text-sand/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {primaryLinks.slice(1, 3).map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-[11px] xl:text-xs font-semibold uppercase tracking-[0.08em] xl:tracking-[0.15em] transition-colors ${
                      active ? "text-orange" : "text-ivory/85 hover:text-ivory"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Centered Brand Logo */}
          <Link
            href="/"
            onClick={() => setMobilePath(null)}
            aria-label="Shambhala Adventures Home"
            className="relative z-50 flex shrink-0 items-center justify-center justify-self-center"
          >
            <ShambhalaLogo variant="ivory" className="h-7 sm:h-8 xl:h-10 w-auto" />
          </Link>

          {/* Right Navigation, Desktop CTA & Mobile Trigger */}
          <div className="flex items-center justify-end gap-2 xl:gap-6">
            <nav aria-label="Secondary navigation" className="hidden lg:flex items-center gap-2 xl:gap-6 whitespace-nowrap">
              {primaryLinks.slice(3).map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-[11px] xl:text-xs font-semibold uppercase tracking-[0.08em] xl:tracking-[0.15em] transition-colors ${
                      active ? "text-orange" : "text-ivory/85 hover:text-ivory"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden lg:block shrink-0">
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => openComingSoon({ source: "navbar_desktop" })}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap bg-orange px-3.5 xl:px-5 py-2.5 text-[11px] xl:text-xs font-bold uppercase tracking-[0.12em] xl:tracking-[0.14em] text-charcoal transition-colors hover:bg-orange-bright cursor-pointer"
                >
                  Enquire Now
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </MagneticButton>
            </div>

            <button
              type="button"
              onClick={() => setMobilePath(mobileOpen ? null : pathname)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className="relative z-50 inline-flex h-11 w-11 items-center justify-center border border-sand/25 bg-charcoal/80 text-ivory lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-40 flex h-dvh flex-col justify-between overflow-y-auto bg-charcoal px-6 pt-24 pb-[max(2rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          <div className="space-y-6">
            <div data-mobile-item>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-sand mb-3">
                Navigation
              </p>
              <ul className="space-y-2 border-b border-sand/15 pb-5">
                <li>
                  <Link
                    href="/"
                    onClick={() => setMobilePath(null)}
                    className={`block font-display text-3xl font-bold uppercase tracking-tight ${
                      pathname === "/" ? "text-orange" : "text-ivory"
                    }`}
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/adventures"
                    onClick={() => setMobilePath(null)}
                    className={`block font-display text-3xl font-bold uppercase tracking-tight ${
                      pathname === "/adventures" ? "text-orange" : "text-ivory"
                    }`}
                  >
                    All Adventures
                  </Link>
                </li>
                {primaryLinks.slice(1).map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobilePath(null)}
                      className={`block font-display text-3xl font-bold uppercase tracking-tight ${
                        pathname === item.href ? "text-orange" : "text-ivory"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/visit"
                    onClick={() => setMobilePath(null)}
                    className={`block font-display text-3xl font-bold uppercase tracking-tight ${
                      pathname === "/visit" ? "text-orange" : "text-ivory"
                    }`}
                  >
                    Visit Us & Directions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    onClick={() => setMobilePath(null)}
                    className={`block font-display text-3xl font-bold uppercase tracking-tight ${
                      pathname === "/faq" ? "text-orange" : "text-ivory"
                    }`}
                  >
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>

            <div data-mobile-item>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-sand mb-3">
                Activities
              </p>
              <div className="grid grid-cols-2 gap-2">
                {phase1Activities.map((act) => (
                  <Link
                    key={act.id}
                    href={`/adventures/${act.slug}`}
                    onClick={() => setMobilePath(null)}
                    className="border border-sand/20 bg-olive/35 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory hover:border-orange"
                  >
                    <span className="block font-mono text-[10px] text-orange">
                      {act.indexLabel}
                    </span>
                    {act.shortTitle}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div data-mobile-item className="mt-8 space-y-4 border-t border-sand/15 pt-5">
            <div className="flex items-start gap-2.5 text-xs text-sand">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
              <span>{siteConfig.location.fullAddress}</span>
            </div>
            {(whatsAppUrl || instagramUrl) && (
              <div className="grid grid-cols-2 gap-2">
                {whatsAppUrl && (
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-center gap-2 border border-[#25D366]/45 bg-[#25D366]/10 text-[10px] font-bold uppercase tracking-[0.16em] text-[#25D366]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    WhatsApp
                  </a>
                )}
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-center gap-2 border border-sand/20 bg-olive/35 text-[10px] font-bold uppercase tracking-[0.16em] text-ivory"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    Instagram
                  </a>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setMobilePath(null);
                openComingSoon({ source: "navbar_mobile" });
              }}
              className="flex w-full items-center justify-center gap-2 bg-orange py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-charcoal cursor-pointer"
            >
              Enquire Now
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
