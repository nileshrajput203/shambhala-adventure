"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Copy, Loader2, Send, AlertCircle, Info } from "lucide-react";
import { phase1Activities } from "@/config/activities";
import { getWhatsAppUrl } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { OpeningStatusBadge, useOpeningStatus } from "@/components/ui/OpeningStatus";

const activityChoices = [
  ...phase1Activities.map((a) => a.name),
  "Café & Garden",
];

const visitTypes = [
  "Friends' Outing",
  "Family Visit",
  "College Group",
  "Group / Corporate",
  "Birthday / Celebration",
  "Couple / Solo Visit",
];

interface SubmissionResult {
  mode: "delivered" | "placeholder";
  notice: string;
  formattedSummary?: string;
}

export function EnquiryForm() {
  const searchParams = useSearchParams();
  const opening = useOpeningStatus();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [visitors, setVisitors] = useState("4");
  const [visitType, setVisitType] = useState(() => {
    const typeParam = searchParams.get("type");
    return typeParam && visitTypes.includes(typeParam) ? typeParam : visitTypes[0];
  });
  const [selectedActivities, setSelectedActivities] = useState<string[]>(() => {
    const actParam = searchParams.get("activity");
    if (actParam === "cafe-garden") return ["Café & Garden"];
    const match = actParam ? phase1Activities.find((a) => a.slug === actParam) : undefined;
    return match ? [match.name] : ["Paintball Arena"];
  });
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleActivity = (name: string) => {
    setSelectedActivities((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const validateClient = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!/^[+\d][\d\s-]{7,15}$/.test(phone.trim())) {
      nextErrors.phone = "Enter a valid phone number (8–15 digits).";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!visitDate) {
      nextErrors.visitDate = "Select your preferred visit date.";
    } else if (visitDate < opening.minBookableDate) {
      nextErrors.visitDate = opening.isOpen
        ? "Select today or an upcoming date."
        : `Bookings open from ${opening.dateLabel} onwards.`;
    }
    const count = Number(visitors);
    if (!Number.isFinite(count) || count < 1 || count > 500) {
      nextErrors.visitors = "Enter between 1 and 500 visitors.";
    }
    if (selectedActivities.length === 0) {
      nextErrors.activities = "Choose at least one activity.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setResult(null);

    if (!validateClient()) return;

    setSubmitting(true);

    const formattedSummary = [
      `Shambhala Adventures — Visit Enquiry`,
      `Name: ${fullName.trim()}`,
      `Phone: ${phone.trim()}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Preferred Date: ${visitDate}`,
      `Visitors: ${visitors}`,
      `Visit Type: ${visitType}`,
      `Activities: ${selectedActivities.join(", ")}`,
      message.trim() ? `Message: ${message.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = getWhatsAppUrl(formattedSummary);

    try {
      void fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          fullName,
          phone,
          email,
          visitDate,
          visitors: Number(visitors),
          visitType,
          activities: selectedActivities,
          message,
          website,
        }),
      }).catch(() => null);

      setResult({
        mode: "placeholder",
        notice: "Redirecting to WhatsApp with your enquiry details...",
        formattedSummary,
      });

      if (waUrl && typeof window !== "undefined") {
        window.location.assign(waUrl);
      }
    } catch {
      setServerError("Network error while validating enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const copySummary = async () => {
    if (!result?.formattedSummary) return;
    await navigator.clipboard.writeText(result.formattedSummary);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const whatsAppHref = result?.formattedSummary
    ? getWhatsAppUrl(result.formattedSummary)
    : null;

  return (
    <form
      id="enquiry-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 border border-olive/15 bg-white p-6 shadow-sm sm:p-10"
    >
      <div className="border-b border-olive/12 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-orange">
            Visit &amp; Group Enquiry
          </span>
          <OpeningStatusBadge tone="light" showCountdown />
        </div>
        <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-charcoal">
          Plan Your Visit to Shambhala
        </h2>
        <p className="mt-1.5 text-sm text-olive/75">
          {opening.isOpen
            ? "Share your preferred date, squad size, and activities. Our team confirms availability and rates directly."
            : `Opening ${opening.dateLabel} in Palghar. Pre-book your preferred date from ${opening.shortLabel} onwards.`}
        </p>
      </div>

      {/* Honeypot anti-spam */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Leave blank</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* Full Name */}
        <div>
          <label
            htmlFor="fullName"
            className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-olive/75"
          >
            Full Name *
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full border border-olive/20 bg-ivory/50 px-4 py-3 text-sm text-charcoal placeholder:text-olive/40 focus:border-orange focus:bg-white focus:outline-none"
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-orange">{errors.fullName}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="phone"
            className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-olive/75"
          >
            Phone / WhatsApp Number *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. +91 ..."
            className="w-full border border-olive/20 bg-ivory/50 px-4 py-3 text-sm text-charcoal placeholder:text-olive/40 focus:border-orange focus:bg-white focus:outline-none"
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-orange">{errors.phone}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-olive/75"
          >
            Email (Optional)
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-olive/20 bg-ivory/50 px-4 py-3 text-sm text-charcoal placeholder:text-olive/40 focus:border-orange focus:bg-white focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-orange">{errors.email}</p>
          )}
        </div>

        {/* Visit Date */}
        <div>
          <label
            htmlFor="visitDate"
            className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-olive/75"
          >
            Preferred Visit Date *
          </label>
          <input
            id="visitDate"
            name="visitDate"
            type="date"
            min={opening.minBookableDate}
            required
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className="w-full border border-olive/20 bg-ivory/50 px-4 py-3 text-sm text-charcoal focus:border-orange focus:bg-white focus:outline-none [color-scheme:light]"
          />
          {!opening.isOpen && (
            <p className="mt-1.5 font-mono text-[10px] text-olive/70">
              Opening {opening.dateLabel} — advance slots open from {opening.shortLabel}.
            </p>
          )}
          {errors.visitDate && (
            <p className="mt-1.5 text-xs text-orange">{errors.visitDate}</p>
          )}
        </div>

        {/* Visitors Count */}
        <div>
          <label
            htmlFor="visitors"
            className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-olive/75"
          >
            Number of Visitors *
          </label>
          <input
            id="visitors"
            name="visitors"
            type="number"
            min={1}
            max={500}
            required
            value={visitors}
            onChange={(e) => setVisitors(e.target.value)}
            className="w-full border border-olive/20 bg-ivory/50 px-4 py-3 text-sm text-charcoal focus:border-orange focus:bg-white focus:outline-none"
          />
          {errors.visitors && (
            <p className="mt-1.5 text-xs text-orange">{errors.visitors}</p>
          )}
        </div>

        {/* Type of Visit */}
        <div>
          <label
            htmlFor="visitType"
            className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-olive/75"
          >
            Type of Visit
          </label>
          <select
            id="visitType"
            name="visitType"
            value={visitType}
            onChange={(e) => setVisitType(e.target.value)}
            className="w-full border border-olive/20 bg-ivory/50 px-4 py-3 text-sm text-charcoal focus:border-orange focus:bg-white focus:outline-none"
          >
            {visitTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interested Activities */}
      <div>
        <span className="mb-2.5 block font-mono text-[11px] uppercase tracking-wider text-olive/75">
          Interested Activities *
        </span>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {activityChoices.map((name) => {
            const checked = selectedActivities.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={checked}
                onClick={() => toggleActivity(name)}
                className={`flex items-center justify-between border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  checked
                    ? "border-orange bg-orange/12 text-charcoal"
                    : "border-olive/20 bg-ivory/40 text-charcoal/75 hover:border-olive/45"
                }`}
              >
                <span>{name}</span>
                <span
                  className={`flex h-4 w-4 items-center justify-center border ${
                    checked ? "border-orange bg-orange text-charcoal" : "border-olive/35"
                  }`}
                >
                  {checked && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}
        </div>
        {errors.activities && (
          <p className="mt-1.5 text-xs text-orange">{errors.activities}</p>
        )}
      </div>

      {/* Additional Message */}
      <div>
        <label
          htmlFor="message"
          className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-olive/75"
        >
          Additional Notes (Optional)
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about preferred timing, group requirements, or any questions..."
          className="w-full border border-olive/20 bg-ivory/50 px-4 py-3 text-sm text-charcoal placeholder:text-olive/40 focus:border-orange focus:bg-white focus:outline-none"
        />
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-orange/60 bg-orange/10 p-4 text-sm text-charcoal"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
          <span>{serverError}</span>
        </div>
      )}

      {result && (
        <div
          role="status"
          className={`space-y-3 border p-5 ${
            result.mode === "delivered"
              ? "border-[#25D366]/60 bg-[#25D366]/10"
              : "border-olive/20 bg-ivory"
          }`}
        >
          <div className="flex items-start gap-2.5 text-sm text-charcoal">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
            <span>{result.notice}</span>
          </div>

          {result.mode === "placeholder" && result.formattedSummary && (
            <div className="space-y-3 border-t border-olive/15 pt-3">
              <pre className="overflow-x-auto whitespace-pre-wrap bg-white p-3.5 font-mono text-xs text-charcoal border border-olive/10">
                {result.formattedSummary}
              </pre>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={copySummary}
                  className="inline-flex items-center gap-2 border border-olive/25 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-charcoal hover:border-orange cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-orange" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy Enquiry Summary"}
                </button>
                {whatsAppHref && (
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#25D366] px-4 py-2 text-xs font-bold uppercase tracking-wider text-charcoal"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    Send on WhatsApp
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2.5 bg-orange px-7 py-4 text-xs font-bold uppercase tracking-[0.2em] text-charcoal transition-colors hover:bg-orange-bright disabled:opacity-60 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Enquiry...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Visit Enquiry
          </>
        )}
      </button>
    </form>
  );
}
