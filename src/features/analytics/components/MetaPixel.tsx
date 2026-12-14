"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";

import { siteConfig } from "@/data/site";

import { metaPageView } from "../utils/metaPixel";

export function MetaPixel() {
  const pathname = usePathname();

  useEffect(() => {
    metaPageView();
  }, [pathname]);

  if (!siteConfig.metaPixelId) return null;
  return <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />;
}
