"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { Suspense, useEffect } from "react";

import { siteConfig } from "@/data/site";

import { metaPageView } from "../utils/metaPixel";

function MetaPageViews() {
  const pathname = usePathname();

  useEffect(() => {
    metaPageView();
  }, [pathname]);

  return null;
}

export function MetaPixel() {
  if (!siteConfig.metaPixelId) return null;
  return (
    <>
      <Suspense fallback={null}>
        <MetaPageViews />
      </Suspense>
      <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />
    </>
  );
}
