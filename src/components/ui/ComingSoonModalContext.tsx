"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Loader2,
  Smile,
  Sparkles,
  X,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { phase1Activities } from "@/config/activities";
import { getWhatsAppUrl } from "@/config/site";
import { usePrefersReducedMotion } from "@/components/motion/GsapEngine";
import { useOpeningStatus } from "@/components/ui/OpeningStatus";

export interface ComingSoonOptions {
  activity?: string;
  source?: string;
}

interface ComingSoonContextValue {
  openComingSoon: (options?: ComingSoonOptions) => void;
}

const ComingSoonModalContext = createContext<ComingSoonContextValue | null>(null);

export function useComingSoonModal(): ComingSoonContextValue {
  const ctx = useContext(ComingSoonModalContext);
  if (!ctx) {
    throw new Error("useComingSoonModal must be used inside ComingSoonModalProvider");
  }
  return ctx;
}

/** Synthesize a dramatic cinematic caution pulse + warm chime via Web Audio API. */
function playCinematicCautionSound() {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Deep cinematic sub-bass impact thud
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(105, now);
    subOsc.frequency.exponentialRampToValueAtTime(36, now + 0.38);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.32, now + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    subOsc.connect(subGain).connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.45);

    // 2. Cautious flickering radar / alert chirps synced to the blink
    const pulseTimes = [0.02, 0.16, 0.3];
    pulseTimes.forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const freq = idx === 2 ? 780 : 620;
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.84, now + offset + 0.09);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);

      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });

    // 3. Soft warm ascending chime as the smiling popup settles
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = "sine";
    chime.frequency.setValueAtTime(523.25, now + 0.48); // C5
    chime.frequency.setValueAtTime(659.25, now + 0.56); // E5
    chimeGain.gain.setValueAtTime(0.001, now + 0.48);
    chimeGain.gain.linearRampToValueAtTime(0.08, now + 0.51);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    chime.connect(chimeGain).connect(ctx.destination);
    chime.start(now + 0.48);
    chime.stop(now + 0.9);

    window.setTimeout(() => {
      void ctx.close().catch(() => null);
    }, 1100);
  } catch {
    // Ignore audio context restriction errors
  }
}

const activityOptions = [
  "All Arenas & Café",
  ...phase1Activities.map((a) => a.name),
  "Café & Garden",
];

export function ComingSoonModalProvider({ children }: { children: React.ReactNode }) {
  const opening = useOpeningStatus();
  const [isOpen, setIsOpen] = useState(false);
  const [blinkKey, setBlinkKey] = useState(0);
  const [triggerSource, setTriggerSource] = useState("website");
  const [activity, setActivity] = useState("All Arenas & Café");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const reducedMotion = usePrefersReducedMotion();

  const openComingSoon = useCallback(
    (options?: ComingSoonOptions) => {
      const nextActivity = options?.activity?.trim() || "All Arenas & Café";
      const nextSource = options?.source?.trim() || "enquire_now";

      setActivity(nextActivity);
      setTriggerSource(nextSource);
      setErrors({});
      setServerError(null);
      setSubmitted(false);
      setBlinkKey((k) => k + 1);
      setIsOpen(true);

      if (!reducedMotion) {
        playCinematicCautionSound();
      }

      // Fire immediate click-event telemetry to /api/notify + GA4 if available
      if (typeof window !== "undefined") {
        const w = window as unknown as {
          gtag?: (...args: unknown[]) => void;
        };
        if (typeof w.gtag === "function") {
          w.gtag("event", "enquire_coming_soon_click", {
            activity: nextActivity,
            source: nextSource,
          });
        }
      }

      void fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType: "click_event",
          activity: nextActivity,
          source: nextSource,
        }),
      }).catch(() => null);
    },
    [reducedMotion]
  );

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeModal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your name.";
    }
    if (!/^[+\d][\d\s-]{7,15}$/.test(phone.trim())) {
      nextErrors.phone = "Enter a valid phone / WhatsApp number.";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const waMessage = [
      opening.isOpen
        ? `Hi Shambhala Adventures! I would like to book / enquire about ${activity}.`
        : `Hi Shambhala Adventures! I would like to pre-book / enquire about ${activity} for your ${opening.dateLabel} opening.`,
      `Name: ${fullName.trim()}`,
      `Phone / WhatsApp: ${phone.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    const waUrl = getWhatsAppUrl(waMessage);

    try {
      void fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          eventType: "notify_signup",
          fullName,
          phone,
          email,
          activity,
          source: triggerSource,
          website,
        }),
      }).catch(() => null);

      if (typeof window !== "undefined") {
        const w = window as unknown as {
          gtag?: (...args: unknown[]) => void;
        };
        if (typeof w.gtag === "function") {
          w.gtag("event", "coming_soon_notify_signup", {
            activity,
            source: triggerSource,
          });
        }
      }

      setSubmitted(true);
      if (waUrl && typeof window !== "undefined") {
        window.location.assign(waUrl);
      }
    } catch {
      setServerError("Network error. Please try again or reach us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsAppNotifyUrl = getWhatsAppUrl(
    opening.isOpen
      ? `Hi Shambhala Adventures! I would like to book ${activity}.${
          fullName ? ` Name: ${fullName}` : ""
        }${phone ? ` Phone: ${phone}` : ""}`
      : `Hi Shambhala Adventures! Please keep me updated for ${activity} (${opening.dateLabel} opening).${
          fullName ? ` Name: ${fullName}` : ""
        }${phone ? ` Phone: ${phone}` : ""}`
  );

  return (
    <ComingSoonModalContext.Provider value={{ openComingSoon }}>
      {children}

      {isOpen && (
        <div
          key={blinkKey}
          role="dialog"
          aria-modal="true"
          aria-labelledby="coming-soon-title"
          className="fixed inset-0 z-[220] flex items-center justify-center p-4 sm:p-6"
        >
          {/* Cinematic dark backdrop + shock caution flash */}
          <div
            onClick={closeModal}
            className="absolute inset-0 bg-charcoal/88 backdrop-blur-md"
          />
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-orange/35 animate-sh-caution-flash"
            />
          )}

          {/* Modal Card with cautious low-opacity cinematic blink entrance */}
          <div
            className={`relative z-10 w-full max-w-lg overflow-hidden border border-orange/45 bg-charcoal-card text-ivory shadow-[0_30px_90px_rgba(0,0,0,0.85)] ${
              reducedMotion ? "" : "animate-sh-caution-blink"
            }`}
          >
            {/* Rigid hazard construction stripe top bar */}
            <div aria-hidden="true" className="h-2 w-full sh-hazard-stripe" />

            <div className="p-6 sm:p-8">
              {/* Top caution bar + close */}
              <div className="flex items-center justify-between gap-3 border-b border-sand/15 pb-4">
                <span className="inline-flex items-center gap-2 border border-orange/40 bg-orange/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-orange">
                  <AlertTriangle className="h-3.5 w-3.5 animate-pulse" />
                  {opening.isOpen
                    ? "Now Open · Palghar Grounds"
                    : `${opening.badgeLabel}${
                        opening.daysRemaining > 0
                          ? ` · ${opening.daysRemaining} ${opening.daysRemaining === 1 ? "Day" : "Days"} Left`
                          : ""
                      }`}
                </span>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close popup"
                  className="flex h-9 w-9 items-center justify-center border border-sand/25 text-sand transition-colors hover:border-orange hover:text-orange cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {submitted ? (
                <div className="py-6 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center border border-orange/45 bg-orange/15 text-orange">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2
                    id="coming-soon-title"
                    className="font-display text-3xl font-extrabold uppercase text-ivory sm:text-4xl"
                  >
                    You&apos;re On The List!
                  </h2>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-ivory/80">
                    Thank you, <strong className="text-ivory">{fullName}</strong>! We&apos;ve
                    saved your details for <strong className="text-orange">{activity}</strong>{" "}
                    {opening.isOpen
                      ? "and our Palghar team will confirm your slot shortly."
                      : `ahead of our ${opening.dateLabel} opening in Palghar.`}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    {whatsAppNotifyUrl && (
                      <a
                        href={whatsAppNotifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#25D366] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-charcoal transition-transform hover:-translate-y-0.5"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        Ping Us On WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={closeModal}
                      className="border border-sand/30 px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ivory hover:border-orange hover:text-orange transition-colors cursor-pointer"
                    >
                      Back To Grounds
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Friendly Smile + Shock Headline */}
                  <div className="mt-5 flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-orange/45 bg-orange text-charcoal shadow-lg">
                      <Smile className="h-7 w-7" />
                    </div>
                    <div>
                      <h2
                        id="coming-soon-title"
                        className="font-display text-2xl font-extrabold uppercase leading-none text-ivory sm:text-3xl"
                      >
                        {opening.isOpen
                          ? "Doors Are Open — Book Your Slot!"
                          : `Opening ${opening.dateLabel}!`}
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-ivory/75 sm:text-sm">
                        {opening.isOpen
                          ? "Shambhala Adventures is open in Palghar! Drop your contact below or ping us on WhatsApp to reserve your visit."
                          : `Our Palghar grounds open on ${opening.dateLabel}. Drop your contact below for opening-day slots, group rates, and early updates.`}
                      </p>
                    </div>
                  </div>

                  {/* Short Instant Notify Form */}
                  <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                    <input
                      type="text"
                      name="website"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div>
                      <label
                        htmlFor="cs-activity"
                        className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-sand"
                      >
                        Property / Arena Interest
                      </label>
                      <select
                        id="cs-activity"
                        value={activity}
                        onChange={(e) => setActivity(e.target.value)}
                        className="mt-1.5 w-full border border-sand/25 bg-charcoal px-3.5 py-2.5 text-sm text-ivory focus:border-orange focus:outline-none"
                      >
                        {activityOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="cs-name"
                          className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-sand"
                        >
                          Your Name *
                        </label>
                        <input
                          id="cs-name"
                          type="text"
                          required
                          placeholder="e.g. Rohan Patil"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="mt-1.5 w-full border border-sand/25 bg-charcoal px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory/35 focus:border-orange focus:outline-none"
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-[11px] text-orange">{errors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="cs-phone"
                          className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-sand"
                        >
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="cs-phone"
                          type="tel"
                          required
                          placeholder="+91 98XXXXXXXX"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="mt-1.5 w-full border border-sand/25 bg-charcoal px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory/35 focus:border-orange focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-[11px] text-orange">{errors.phone}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="cs-email"
                        className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-sand"
                      >
                        Email Address (Optional)
                      </label>
                      <input
                        id="cs-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full border border-sand/25 bg-charcoal px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory/35 focus:border-orange focus:outline-none"
                      />
                      {errors.email && (
                        <p className="mt-1 text-[11px] text-orange">{errors.email}</p>
                      )}
                    </div>

                    {serverError && (
                      <p className="border border-orange/40 bg-orange/10 px-3 py-2 text-xs text-orange">
                        {serverError}
                      </p>
                    )}

                    <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex flex-1 items-center justify-center gap-2 bg-orange px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-orange-bright disabled:opacity-60 cursor-pointer"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <BellRing className="h-4 w-4" />
                            Notify Me Instantly
                          </>
                        )}
                      </button>

                      <span className="inline-flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-sand/75">
                        <Sparkles className="h-3.5 w-3.5 text-orange" />
                        First-access priority
                      </span>
                    </div>
                  </form>
                </>
              )}
            </div>

            {/* Rigid hazard construction stripe bottom bar */}
            <div aria-hidden="true" className="h-1.5 w-full sh-hazard-stripe" />
          </div>
        </div>
      )}
    </ComingSoonModalContext.Provider>
  );
}
