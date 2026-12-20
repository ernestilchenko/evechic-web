import { siteConfig } from "@/data/site";

import { feedItemId, type PurchasedItem } from "./googleAds";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: Fbq;
  loaded?: boolean;
  version?: string;
};
type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

const REPORTED_PREFIX = "evechic:meta-purchase:";

function pixelId(): string {
  return siteConfig.metaPixelId;
}

function fbq(): Fbq | null {
  if (typeof window === "undefined" || !pixelId()) return null;
  const pixelWindow = window as PixelWindow;
  if (!pixelWindow.fbq) {
    const queue: Fbq = function (...args: unknown[]) {
      if (queue.callMethod) queue.callMethod(...args);
      else queue.queue?.push(args);
    };
    queue.push = queue;
    queue.queue = [];
    queue.loaded = true;
    queue.version = "2.0";
    pixelWindow.fbq = queue;
    pixelWindow._fbq = queue;
    queue("init", pixelId());
  }
  return pixelWindow.fbq;
}

const SCRIPT_ID = "meta-pixel";

function whenIdle(callback: () => void) {
  const run = () =>
    "requestIdleCallback" in window
      ? window.requestIdleCallback(callback, { timeout: 4000 })
      : setTimeout(callback, 1500);
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
}

/** The pixel script (~270 KB) loads after the page is shown and idle, so it doesn't slow the first screen on phones.
 * Events tracked before that wait in the fbq queue. */
export function loadMetaPixel() {
  if (!fbq() || document.getElementById(SCRIPT_ID)) return;
  whenIdle(appendPixelScript);
}

function appendPixelScript() {
  if (document.getElementById(SCRIPT_ID)) return;
  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

export function metaPageView() {
  fbq()?.("track", "PageView");
}

export function metaViewContent(ids: string[], price: string | number) {
  if (ids.length === 0) return;
  fbq()?.("track", "ViewContent", {
    content_ids: ids,
    content_type: "product",
    value: Number(price),
    currency: "UAH",
  });
}

export function metaAddToCart(id: string, price: string | number) {
  fbq()?.("track", "AddToCart", {
    content_ids: [id],
    content_type: "product",
    value: Number(price),
    currency: "UAH",
  });
}

export function metaInitiateCheckout(ids: string[], value: string | number, numItems: number) {
  fbq()?.("track", "InitiateCheckout", {
    content_ids: ids,
    content_type: "product",
    value: Number(value),
    currency: "UAH",
    num_items: numItems,
  });
}

export function metaContact() {
  fbq()?.("track", "Contact");
}

function readCookie(name: string) {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : "";
}

export function metaCookies() {
  return { fbp: readCookie("_fbp"), fbc: readCookie("_fbc") };
}

export function metaPurchase(orderNumber: number, total: string | number, items: PurchasedItem[] = []) {
  const track = fbq();
  if (!track) return;
  const key = `${REPORTED_PREFIX}${orderNumber}`;
  try {
    if (window.localStorage.getItem(key)) return;
    window.localStorage.setItem(key, "1");
  } catch {}
  const contents = items
    .filter((item) => item.variant_id !== null)
    .map((item) => ({
      id: feedItemId(item.sku, item.variant_id as number),
      quantity: item.quantity,
      item_price: Number(item.unit_price),
    }));
  track(
    "track",
    "Purchase",
    {
      content_ids: contents.map((content) => content.id),
      contents,
      content_type: "product",
      value: Number(total),
      currency: "UAH",
    },
    { eventID: `purchase-${orderNumber}` },
  );
}
