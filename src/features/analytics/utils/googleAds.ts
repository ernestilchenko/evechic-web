import { siteConfig } from "@/data/site";

type Gtag = (...args: unknown[]) => void;
type TagWindow = Window & { gtag?: Gtag; dataLayer?: unknown[] };

const REPORTED_PREFIX = "evechic:gads-purchase:";

function tagFunction(): Gtag {
  const tagWindow = window as TagWindow;
  return (
    tagWindow.gtag ??
    function queue() {
      tagWindow.dataLayer = tagWindow.dataLayer ?? [];
      // eslint-disable-next-line prefer-rest-params
      tagWindow.dataLayer.push(arguments);
    }
  );
}

export function feedItemId(sku: string, variantId: number) {
  return `${sku}-${variantId}`;
}

function destinations() {
  const analyticsId: string = siteConfig.googleAnalyticsId;
  return analyticsId ? [siteConfig.googleAds.tagId, analyticsId] : siteConfig.googleAds.tagId;
}

function reportItems(event: "view_item" | "add_to_cart", ids: string[], price: string | number) {
  if (typeof window === "undefined" || ids.length === 0) return;
  tagFunction()("event", event, {
    send_to: destinations(),
    value: Number(price),
    currency: "UAH",
    items: ids.map((id) => ({ id, item_id: id, google_business_vertical: "retail" })),
  });
}

export function reportBeginCheckout(ids: string[], value: string | number) {
  if (typeof window === "undefined" || ids.length === 0) return;
  tagFunction()("event", "begin_checkout", {
    send_to: destinations(),
    value: Number(value),
    currency: "UAH",
    items: ids.map((id) => ({ id, item_id: id, google_business_vertical: "retail" })),
  });
}

export function reportContact() {
  if (typeof window === "undefined") return;
  tagFunction()("event", "contact", { send_to: destinations(), method: "instagram_direct" });
}

export function reportViewItem(ids: string[], price: string | number) {
  reportItems("view_item", ids, price);
}

export function reportAddToCart(id: string, price: string | number) {
  reportItems("add_to_cart", [id], price);
}

export type PurchasedItem = { variant_id: number | null; sku: string; quantity: number; unit_price: string };

export function reportPurchase(
  orderNumber: number,
  total: string | number,
  items: PurchasedItem[] = [],
  email: string | null = null,
) {
  if (typeof window === "undefined") return;
  const gtag = tagFunction();
  const key = `${REPORTED_PREFIX}${orderNumber}`;
  try {
    if (window.localStorage.getItem(key)) return;
    window.localStorage.setItem(key, "1");
  } catch {}
  if (email && email.includes("@") && !email.includes("*")) {
    gtag("set", "user_data", { email: email.trim().toLowerCase() });
  }
  gtag("event", "purchase", {
    transaction_id: String(orderNumber),
    value: Number(total),
    currency: "UAH",
    items: items
      .filter((item) => item.variant_id !== null)
      .map((item) => ({
        item_id: feedItemId(item.sku, item.variant_id as number),
        quantity: item.quantity,
        price: Number(item.unit_price),
      })),
  });
  gtag("event", "conversion", {
    send_to: siteConfig.googleAds.purchaseLabel,
    value: Number(total),
    currency: "UAH",
    transaction_id: String(orderNumber),
  });
}
