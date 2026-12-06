import React from "react";
import FuzzyGazeFooter, { type FooterColumn } from "@/components/ui/fuzzy-gaze-footer";
import { ShambhalaLogo } from "@/components/brand/ShambhalaLogo";
import { phase1Activities } from "@/config/activities";
import { getPhoneHref, getWhatsAppUrl, siteConfig } from "@/config/site";

export function Footer() {
  const phoneHref = getPhoneHref();
  const whatsAppUrl = getWhatsAppUrl(
    "Hi Shambhala Adventures, I would like to enquire about visiting Palghar."
  );

  const columns: FooterColumn[] = [
    {
      title: "Adventures",
      links: [
        { label: "All Adventures", href: "/adventures" },
        ...phase1Activities.map((act) => ({
          label: act.shortTitle,
          href: `/adventures/${act.slug}`,
        })),
      ],
    },
    {
      title: "Destination",
      links: [
        { label: "Experiences", href: "/experiences" },
        { label: "Café & Garden", href: "/cafe-garden" },
        { label: "Visual Gallery", href: "/gallery" },
        { label: "About Us", href: "/about" },
      ],
    },
    {
      title: "Plan Visit",
      links: [
        { label: "Visit & Map", href: "/visit" },
        ...(siteConfig.location.mapsUrl
          ? [{ label: "Google Maps", href: siteConfig.location.mapsUrl }]
          : []),
        { label: "Visitor FAQs", href: "/faq" },
        { label: "Enquiry Form", href: "/contact" },
        ...(whatsAppUrl
          ? [{ label: "WhatsApp", href: whatsAppUrl }]
          : []),
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms", href: "/terms-and-conditions" },
        { label: "Cancellations", href: "/cancellation-policy" },
        ...(phoneHref && siteConfig.contact.phone
          ? [{ label: siteConfig.contact.phone, href: phoneHref }]
          : []),
      ],
    },
  ];

  const bellyLabel =
    siteConfig.contact.email ??
    `${siteConfig.contact.phone ?? "+91 87664 43764"} · PALGHAR`;
  const bellyHref = siteConfig.contact.email
    ? `mailto:${siteConfig.contact.email}`
    : phoneHref ?? "/contact";

  return (
    <FuzzyGazeFooter
      wordmark="Shambhala Adventures"
      wordmarkNode={
        <ShambhalaLogo
          variant="ivory"
          className="h-7 sm:h-7 lg:h-10 xl:h-11 w-auto"
        />
      }
      wordmarkHref="/"
      columns={columns}
      bottomLabel={bellyLabel}
      bottomHref={bellyHref}
      background="#7D8378"
      tintFilter="sage"
      rain
      className="[&_.fgf-in]:!pt-20 [&_.fgf-in]:!pb-14 md:[&_.fgf-in]:!pt-28 md:[&_.fgf-in]:!pb-[40px] [&_.fgf-logo]:!mt-0 [&_.fgf-word]:!leading-none"
    />
  );
}
