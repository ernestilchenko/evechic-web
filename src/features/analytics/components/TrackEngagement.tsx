"use client";

import { useEffect } from "react";

import { track } from "../services/track";

const SCROLL_PX = 600;
const DWELL_MS = 20000;

/** Sends one "engaged" event per page the first time someone taps, scrolls past the first screen or stays 20 s.
 * Tells apart people who really looked at the product from those who left at once. */
export function TrackEngagement({ productId }: { productId?: number }) {
  useEffect(() => {
    let sent = false;
    const send = () => {
      if (sent) return;
      sent = true;
      track("engaged", { productId });
      cleanup();
    };
    const onScroll = () => {
      if (window.scrollY > SCROLL_PX) send();
    };
    const timer = window.setTimeout(send, DWELL_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", send, { passive: true });
    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", send);
    }
    return cleanup;
  }, [productId]);
  return null;
}
