export interface SiteConfig {
  brandName: string;
  shortName: string;
  tagline: string;
  subTagline: string;
  domain: string;
  opening: {
    dateIso: string;
    dateLabel: string;
    shortLabel: string;
  };
  location: {
    landmark: string;
    city: string;
    state: string;
    country: string;
    fullAddress: string;
    regionServed: string[];
    coordinatesLabel: string;
    geo: {
      latitude: number;
      longitude: number;
    };
    /** Set NEXT_PUBLIC_GOOGLE_MAPS_URL when verified */
    mapsUrl: string | null;
    /** Set NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL when verified */
    mapsEmbedUrl: string | null;
  };
  contact: {
    /** Set NEXT_PUBLIC_PHONE_NUMBER (e.g. +91XXXXXXXXXX) when verified */
    phone: string | null;
    phonePlaceholder: string;
    /** Set NEXT_PUBLIC_WHATSAPP_NUMBER (digits with country code, e.g. 91XXXXXXXXXX) when verified */
    whatsappNumber: string | null;
    whatsappPlaceholder: string;
    /** Set NEXT_PUBLIC_CONTACT_EMAIL when verified */
    email: string | null;
    emailPlaceholder: string;
    /** Set NEXT_PUBLIC_OPENING_HOURS when verified */
    openingHours: string | null;
    openingHoursPlaceholder: string;
  };
  integrations: {
    /** Optional webhook / CRM endpoint for /api/enquiry forwarding */
    enquiryWebhookConfigured: boolean;
    /** Set NEXT_PUBLIC_GOOGLE_REVIEWS_EMBED_URL or API key when Google Business Profile is live */
    googleReviewsConfigured: boolean;
    /** Set NEXT_PUBLIC_GA_MEASUREMENT_ID for Google Analytics 4 */
    gaMeasurementId: string | null;
  };
  social: {
    instagram: string | null;
    facebook: string | null;
    youtube: string | null;
  };
}

const cleanEnv = (value: string | undefined): string | null => {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const DEFAULT_GOOGLE_MAPS_URL = "https://maps.app.goo.gl/9Lb3DcoPxmHxsb2t5";
export const DEFAULT_GOOGLE_MAPS_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3756!2d72.781436!3d19.7180437!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be71dcb668f0e37%3A0x8f11cb6b21b0ca59!2sShambhala%20adventures!5e1!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin";

/** Force Google Maps embeds into satellite mode (`!5e1` / `t=k`) */
function toSatelliteEmbedUrl(url: string): string {
  if (url.includes("!5e0")) {
    return url.replaceAll("!5e0", "!5e1");
  }
  if (url.includes("output=embed") && !/[?&]t=k\b/.test(url)) {
    const cleaned = url.replace(/([?&])t=[^&]+&?/, "$1").replace(/[?&]$/, "");
    return `${cleaned}${cleaned.includes("?") ? "&" : "?"}t=k`;
  }
  return url;
}

export const siteConfig: SiteConfig = {
  brandName: "Shambhala Adventures",
  shortName: "Shambhala",
  tagline: "More Than a Game. It's an Adventure.",
  subTagline: "Outdoor Paintball, Archery, Target Shooting & Cricket in Palghar.",
  domain: cleanEnv(process.env.NEXT_PUBLIC_SITE_URL) ?? "https://shambhala-adventures.com",
  opening: {
    dateIso: "2026-12-18",
    dateLabel: "18th December 2026",
    shortLabel: "18 Dec 2026",
  },
  location: {
    landmark: "Near Shambhala Farms",
    city: "Palghar",
    state: "Maharashtra",
    country: "India",
    fullAddress: "Near Shambhala Farms, Palghar, Maharashtra, India",
    regionServed: ["Palghar", "Mumbai", "Thane", "Vasai-Virar", "Boisar"],
    coordinatesLabel: "PALGHAR · MAHARASHTRA · NEAR SHAMBHALA FARMS",
    geo: {
      latitude: 19.7180437,
      longitude: 72.781436,
    },
    mapsUrl:
      cleanEnv(process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL) ??
      DEFAULT_GOOGLE_MAPS_URL,
    mapsEmbedUrl: toSatelliteEmbedUrl(
      cleanEnv(process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL) ??
        DEFAULT_GOOGLE_MAPS_EMBED_URL,
    ),
  },
  contact: {
    phone: cleanEnv(process.env.NEXT_PUBLIC_PHONE_NUMBER) ?? "+91 87664 43764",
    phonePlaceholder: "Call or WhatsApp +91 87664 43764",
    whatsappNumber: cleanEnv(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? "918766443764",
    whatsappPlaceholder: "Message us on WhatsApp at +91 87664 43764",
    email: cleanEnv(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
    emailPlaceholder: "Enquire via phone, WhatsApp, or the form",
    openingHours: cleanEnv(process.env.NEXT_PUBLIC_OPENING_HOURS),
    openingHoursPlaceholder: "Timings shared upon booking enquiry",
  },
  integrations: {
    enquiryWebhookConfigured: Boolean(cleanEnv(process.env.ENQUIRY_WEBHOOK_URL)),
    googleReviewsConfigured: Boolean(cleanEnv(process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID)),
    gaMeasurementId: cleanEnv(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
  },
  social: {
    instagram:
      cleanEnv(process.env.NEXT_PUBLIC_INSTAGRAM_URL) ??
      "https://www.instagram.com/shambhala.adventures/",
    facebook: cleanEnv(process.env.NEXT_PUBLIC_FACEBOOK_URL),
    youtube: cleanEnv(process.env.NEXT_PUBLIC_YOUTUBE_URL),
  },
};

export function getWhatsAppUrl(prefilledMessage: string): string | null {
  if (!siteConfig.contact.whatsappNumber) return null;
  const digits = siteConfig.contact.whatsappNumber.replace(/[^\d]/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(prefilledMessage)}`;
}

export function getPhoneHref(): string | null {
  if (!siteConfig.contact.phone) return null;
  const cleaned = siteConfig.contact.phone.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : null;
}

export interface OpeningState {
  isOpen: boolean;
  daysRemaining: number;
  todayIst: string;
  dateIso: string;
  dateLabel: string;
  shortLabel: string;
  badgeLabel: string;
  minBookableDate: string;
}

/** Returns current calendar date in IST (Asia/Kolkata, +05:30) as YYYY-MM-DD. */
export function getIstDateIso(now = new Date()): string {
  const istMs = now.getTime() + 330 * 60_000;
  return new Date(istMs).toISOString().slice(0, 10);
}

/** Computes live opening state against the 18th December 2026 launch date in IST. */
export function getOpeningState(now = new Date()): OpeningState {
  const todayIst = getIstDateIso(now);
  const { dateIso, dateLabel, shortLabel } = siteConfig.opening;
  const isOpen = todayIst >= dateIso;

  const todayMidnight = Date.parse(`${todayIst}T00:00:00Z`);
  const openMidnight = Date.parse(`${dateIso}T00:00:00Z`);
  const daysRemaining = isOpen
    ? 0
    : Math.max(0, Math.round((openMidnight - todayMidnight) / 86_400_000));

  const badgeLabel = isOpen
    ? `Now Open · Since ${shortLabel}`
    : daysRemaining === 1
      ? `Opening Tomorrow · ${shortLabel}`
      : `Opening ${shortLabel}`;

  return {
    isOpen,
    daysRemaining,
    todayIst,
    dateIso,
    dateLabel,
    shortLabel,
    badgeLabel,
    minBookableDate: isOpen ? todayIst : dateIso,
  };
}
