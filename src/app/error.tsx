"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const RELOAD_KEY = "evechic:navigation-reload";
const NAVIGATION_FAILURE =
  /Minified React error #412|Connection closed|ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/;

function reloadOnce() {
  const path = window.location.pathname + window.location.search;
  if (window.sessionStorage.getItem(RELOAD_KEY) === path) return false;
  window.sessionStorage.setItem(RELOAD_KEY, path);
  window.location.reload();
  return true;
}

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (NAVIGATION_FAILURE.test(String(error?.message ?? ""))) reloadOnce();
  }, [error]);

  return (
    <main id="main" className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="font-serif text-4xl font-light">{t("errors.generic.title")}</h1>
      <p className="text-muted max-w-md">{t("errors.generic.text")}</p>
      <Button onClick={() => (reloadOnce() ? undefined : reset())}>{t("errors.generic.retry")}</Button>
    </main>
  );
}
