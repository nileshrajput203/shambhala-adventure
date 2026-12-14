import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { phase1Activities, type ActivityItem } from "@/config/activities";

export function buildPageMetadata({
  title,
  description,
  path,
  image = "/images/paintball-poster.jpg",
  keywords = [],
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
}): Metadata {
  const canonical = `${siteConfig.domain}${path === "/" ? "" : path}`;

  return {
    title: {
      absolute: title,
    },
    description,
    keywords: [
      "Shambhala Adventures",
      "Adventure park in Palghar",
      "Adventure activities near Mumbai",
      "Paintball in Palghar",
      "Archery near Mumbai",
      "Outdoor activities near Mumbai",
      "Weekend adventure near Mumbai",
      "Group activities in Palghar",
      ...keywords,
    ],
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.brandName,
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: `${siteConfig.domain}${image}`,
          alt: `${title} — ${siteConfig.brandName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${siteConfig.domain}${image}`],
    },
  };
}

export function buildLocalBusinessSchema() {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["TouristAttraction", "SportsActivityLocation", "LocalBusiness"],
    "@id": `${siteConfig.domain}/#destination`,
    name: siteConfig.brandName,
    description:
      "Shambhala Adventures is an outdoor adventure and recreational destination near Shambhala Farms, Palghar, Maharashtra, offering Paintball Arena, Target Shooting, Archery, Cricket Practice Machine, and a Café & Garden relaxation space.",
    url: siteConfig.domain,
    image: `${siteConfig.domain}/images/paintball-poster.jpg`,
    slogan: siteConfig.tagline,
    openingDate: siteConfig.opening.dateIso,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.location.landmark,
      addressLocality: siteConfig.location.city,
      addressRegion: siteConfig.location.state,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.location.geo.latitude,
      longitude: siteConfig.location.geo.longitude,
    },
    areaServed: siteConfig.location.regionServed.map((area) => ({
      "@type": "City",
      name: area,
    })),
    knowsAbout: [
      "Outdoor Paintball Arena",
      "Recreational Target Shooting",
      "Outdoor Archery",
      "Cricket Bowling Machine Practice",
      "Group & Corporate Outdoor Outings",
    ],
    amenityFeature: [
      ...phase1Activities.map((act) => ({
        "@type": "LocationFeatureSpecification",
        name: act.name,
        value: true,
      })),
      {
        "@type": "LocationFeatureSpecification",
        name: "Café and Outdoor Garden Seating",
        value: true,
      },
    ],
  };

  if (siteConfig.contact.phone) {
    schema.telephone = siteConfig.contact.phone;
  }
  if (siteConfig.contact.email) {
    schema.email = siteConfig.contact.email;
  }
  if (siteConfig.location.mapsUrl) {
    schema.hasMap = siteConfig.location.mapsUrl;
  }

  const socialProfiles = [
    siteConfig.social.instagram,
    siteConfig.social.facebook,
    siteConfig.social.youtube,
  ].filter((url): url is string => Boolean(url));
  if (socialProfiles.length > 0) {
    schema.sameAs = socialProfiles;
  }

  schema.potentialAction = {
    "@type": "ReserveAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${siteConfig.domain}/contact`,
      actionPlatform: [
        "http://schema.org/DesktopWebPlatform",
        "http://schema.org/MobileWebPlatform",
      ],
    },
  };

  return schema;
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.domain}/#website`,
    name: siteConfig.brandName,
    url: siteConfig.domain,
    inLanguage: "en-IN",
    publisher: {
      "@id": `${siteConfig.domain}/#destination`,
    },
  };
}

export function buildActivitySchema(activity: ActivityItem) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${siteConfig.domain}/adventures/${activity.slug}#service`,
    name: activity.name,
    serviceType: activity.shortTitle,
    description: activity.seoDescription,
    url: `${siteConfig.domain}/adventures/${activity.slug}`,
    image: `${siteConfig.domain}${activity.heroImage.src}`,
    provider: {
      "@id": `${siteConfig.domain}/#destination`,
    },
    areaServed: siteConfig.location.regionServed.map((area) => ({
      "@type": "City",
      name: area,
    })),
    audience: {
      "@type": "Audience",
      audienceType: activity.suitableAudience.join(", "),
    },
  };
}

export function buildFAQSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(
  crumbs: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: crumb.name,
      item: `${siteConfig.domain}${crumb.path === "/" ? "" : crumb.path}`,
    })),
  };
}
