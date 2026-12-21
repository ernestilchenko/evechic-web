import { PROXY_BASE_URL } from "@/features/auth/constants/session";

import { currentSession, peekSessionId, visitorId } from "../utils/ids";

export type TrackKind =
  "page_view" | "product_view" | "add_to_cart" | "checkout_start" | "checkout_step" | "contact" | "engaged";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;

const CAMPAIGN_PARAMS = ["gclid", "gbraid", "wbraid", "fbclid", "utm_source", "utm_campaign"] as const;

function campaignKey(params: URLSearchParams) {
  return CAMPAIGN_PARAMS.map((key) => params.get(key) ?? "")
    .join("|")
    .replace(/^\|+$/, "");
}

export function track(kind: TrackKind, options: { productId?: number; detail?: string } = {}) {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const session = currentSession(campaignKey(params));
    const body: Record<string, unknown> = {
      session_id: session.id,
      visitor_id: visitorId(),
      kind,
      path: window.location.pathname,
      product_id: options.productId ?? null,
    };
    if (options.detail) body.detail = options.detail.slice(0, 60);
    if (session.isNew) {
      body.referrer = document.referrer;
      UTM_KEYS.forEach((key) => {
        const value = params.get(key);
        if (value) body[key] = value;
      });
      const gclid = params.get("gclid") ?? params.get("gbraid") ?? params.get("wbraid");
      if (gclid) body.gclid = gclid;
      const fbclid = params.get("fbclid");
      if (fbclid) body.fbclid = fbclid;
    }
    void fetch(`${PROXY_BASE_URL}/analytics/collect`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => undefined);
  } catch {}
}

export function analyticsHeaders(): Record<string, string> {
  const id = peekSessionId();
  return id ? { "X-Analytics-Session": id } : {};
}

const sentSteps = new Set<string>();

/** One checkout step ("field:phone", "submit", "invalid:phone,city", "pay_redirect"...), to see where people give up.
 * "field:*" steps are sent once per page load; the others every time they happen. */
export function trackCheckoutStep(detail: string) {
  if (detail.startsWith("field:")) {
    if (sentSteps.has(detail)) return;
    sentSteps.add(detail);
  }
  track("checkout_step", { detail });
}
