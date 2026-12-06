import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans, Space_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrolling, CustomCursor } from "@/components/motion/GsapEngine";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingSocialActions } from "@/components/layout/FloatingSocialActions";
import { Preloader } from "@/components/layout/Preloader";
import { ComingSoonModalProvider } from "@/components/ui/ComingSoonModalContext";
import { StructuredData } from "@/components/seo/StructuredData";
import { AnalyticsScript } from "@/components/seo/AnalyticsScript";
import { buildLocalBusinessSchema, buildWebSiteSchema } from "@/lib/seo";
import { siteConfig } from "@/config/site";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0B0B0B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.domain),
  title: {
    default: "Shambhala Adventures | Outdoor Adventure Park in Palghar near Mumbai",
    template: "%s | Shambhala Adventures",
  },
  description:
    "Shambhala Adventures near Shambhala Farms, Palghar, Maharashtra. Outdoor Paintball Arena, Target Shooting, Archery, Cricket Practice Machine, and a Café & Garden for groups from Palghar, Thane, and Mumbai.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.brandName,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-charcoal text-ivory font-sans">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("sh_visited_v1")==="1"){var s=document.createElement("style");s.id="sh-preload-skip";s.textContent="[data-sh-preloader]{display:none!important}";document.head.appendChild(s)}}catch(e){}`,
          }}
        />
        <AnalyticsScript />
        <StructuredData data={buildLocalBusinessSchema()} />
        <StructuredData data={buildWebSiteSchema()} />
        <Preloader />
        <ComingSoonModalProvider>
          <SmoothScrolling>
            <CustomCursor />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-orange focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-charcoal"
            >
              Skip to main content
            </a>
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <FloatingSocialActions />
          </SmoothScrolling>
        </ComingSoonModalProvider>
      </body>
    </html>
  );
}
