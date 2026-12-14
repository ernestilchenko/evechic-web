"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";

import { siteConfig } from "@/data/site";

import { loadMetaPixel, metaPageView } from "../utils/metaPixel";

function MetaPageViews() {
  const pathname = usePathname();

  useEffect(() => {
    metaPageView();
  }, [pathname]);

  return null;
}

export function MetaPixel() {
  useEffect(() => {
    loadMetaPixel();
  }, []);

  if (!siteConfig.metaPixelId) return null;
  return (
    <Suspense fallback={null}>
      <MetaPageViews />
    </Suspense>
  );
}
