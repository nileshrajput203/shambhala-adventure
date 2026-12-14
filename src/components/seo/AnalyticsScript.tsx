import React from "react";
import Script from "next/script";
import { siteConfig } from "@/config/site";

export function AnalyticsScript() {
  const id = siteConfig.integrations.gaMeasurementId;
  if (!id || !/^G-[A-Z0-9]+$/i.test(id)) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="shambhala-ga4" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${id}');`}
      </Script>
    </>
  );
}
