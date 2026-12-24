"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { SizeChip } from "@/components/ui/SizeChip";
import { routes } from "@/data/routes";
import { siteConfig } from "@/data/site";
import {
  feedItemId,
  metaAddToCart,
  metaContact,
  metaViewContent,
  reportAddToCart,
  reportContact,
  reportViewItem,
  track,
} from "@/features/analytics";
import { useCart } from "@/features/cart";
import { apiErrorText } from "@/lib/apiMessage";
import type { Color, ProductVariant } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";
import { t, type MessageKey } from "@/lib/i18n";

import { NotifyStock } from "./NotifyStock";
import { useProductColor } from "./ProductColorContext";
import { SizeChart } from "./SizeChart";

type ProductPurchaseProps = {
  productId: number;
  productName: string;
  productSlug: string;
  productSku: string;
  price: string;
  fitVerdict?: "small" | "true_to_size" | "large" | null;
  variants: ProductVariant[];
  sizes: string[];
  sizeChart?: string;
  favorite?: React.ReactNode;
};

type Feedback = { tone: "error" | "success"; text: string } | null;

function uniqueColors(variants: ProductVariant[]) {
  const colors = new Map<number, Color>();
  variants.forEach((variant) => colors.set(variant.color.id, variant.color));
  return [...colors.values()];
}

const FINISHES: { suffix: string; label: MessageKey }[] = [
  { suffix: "матовий", label: "productPage.finishMatte" },
  { suffix: "глянцевий", label: "productPage.finishGlossy" },
];

function colorGroups(colors: Color[]) {
  const finishOf = (color: Color) =>
    FINISHES.find((finish) => color.name.toLowerCase().endsWith(` ${finish.suffix}`));
  if (!colors.some(finishOf)) return [{ label: null, colors }];
  const groups = FINISHES.map((finish) => ({
    label: finish.label as MessageKey | null,
    colors: colors.filter((color) => finishOf(color) === finish),
  }));
  groups.push({ label: null, colors: colors.filter((color) => !finishOf(color)) });
  return groups.filter((group) => group.colors.length > 0);
}

export function ProductPurchase({
  productId,
  productName,
  productSlug,
  productSku,
  price,
  fitVerdict,
  variants,
  sizes,
  sizeChart,
  favorite,
}: ProductPurchaseProps) {
  const router = useRouter();
  const { addItem, cart } = useCart();
  const sizeLabelId = useId();
  const colors = useMemo(() => uniqueColors(variants), [variants]);
  const groups = useMemo(() => colorGroups(colors), [colors]);
  const { colorId, setColorId } = useProductColor();
  const [size, setSize] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [contactHint, setContactHint] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const chartId = useId();
  const actionsRef = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = actionsRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShowBar(!entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const selectedColor = colors.find((color) => color.id === colorId) ?? null;
  const colorVariants = variants.filter((variant) => variant.color.id === colorId);
  const sizeOrder = sizes.length ? sizes : colorVariants.map((variant) => variant.size);
  const sizeVariants = sizeOrder
    .map((value) => colorVariants.find((variant) => variant.size === value))
    .filter((variant): variant is ProductVariant => Boolean(variant));
  const selectedVariant = sizeVariants.find((variant) => variant.size === size) ?? null;
  const inCart = Boolean(
    selectedVariant && cart?.items.some((item) => item.variant_id === selectedVariant.id),
  );
  const soldOut = !variants.some((variant) => variant.stock > 0);
  const busy = addItem.isPending || redirecting;

  useEffect(() => {
    const shown = variants.filter((variant) => variant.color.id === colorId);
    const ids = shown.map((variant) => feedItemId(productSku, variant.id));
    reportViewItem(ids, price);
    metaViewContent(ids, price);
  }, [variants, colorId, productSku, price]);

  const askInDirect = () => {
    const details = [selectedColor?.name, selectedVariant?.size].filter(Boolean).join(", ");
    const text = t("productPage.contact.message", {
      name: productName,
      details: details ? ` (${details})` : "",
      url: `${window.location.origin}${routes.product(productSlug)}`,
    });
    navigator.clipboard?.writeText(text).catch(() => {});
    track("contact", { productId });
    metaContact();
    reportContact();
    setContactHint(true);
    window.open(siteConfig.socials.instagramDirect, "_blank", "noopener");
  };

  const addLabel =
    addItem.isPending && !redirecting
      ? t("productPage.actions.adding")
      : inCart
        ? t("productPage.actions.inCart")
        : t("productPage.actions.addToCart");

  const add = async (checkout: boolean) => {
    if (!selectedVariant || selectedVariant.stock <= 0) {
      setFeedback({ tone: "error", text: t("productPage.messages.selectSize") });
      sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setFeedback(null);
    if (inCart) {
      setRedirecting(true);
      router.push(checkout ? routes.checkout : routes.cart);
      return;
    }
    try {
      await addItem.mutateAsync({ variantId: selectedVariant.id });
      track("add_to_cart", { productId });
      reportAddToCart(feedItemId(productSku, selectedVariant.id), price);
      metaAddToCart(feedItemId(productSku, selectedVariant.id), price);
      if (checkout) {
        setRedirecting(true);
        router.push(routes.checkout);
        return;
      }
      setFeedback({ tone: "success", text: t("productPage.messages.added") });
    } catch (error) {
      setFeedback({
        tone: "error",
        text: apiErrorText(error, "productPage.messages.error"),
      });
    }
  };

  return (
    <div className="flex flex-col gap-[22px]">
      {colors.length > 0 ? (
        <div className="flex flex-col gap-3 pt-1.5">
          <p className="text-muted text-[10.5px] font-semibold tracking-[0.2em] uppercase" aria-live="polite">
            {selectedColor
              ? t("productPage.colorSelected", { name: selectedColor.name })
              : t("productPage.color")}
          </p>
          {groups.map((group) => (
            <div key={group.label ?? "other"} className="flex flex-col gap-2">
              {group.label ? <p className="text-muted text-[11px]">{t(group.label)}</p> : null}
              <div
                role="group"
                aria-label={group.label ? t(group.label) : t("productPage.color")}
                className="flex flex-wrap gap-2.5"
              >
                {group.colors.map((color) => (
                  <ColorSwatch
                    key={color.id}
                    size="md"
                    hex={color.hex}
                    label={color.name}
                    selected={color.id === colorId}
                    onClick={() => {
                      setColorId(color.id);
                      setFeedback(null);
                      const match = variants.find(
                        (variant) => variant.color.id === color.id && variant.size === size,
                      );
                      if (!match || match.stock <= 0) setSize(null);
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {sizeVariants.length > 0 ? (
        <div ref={sizesRef} className="flex flex-col gap-3">
          <div className="flex items-baseline">
            <p
              id={sizeLabelId}
              className="text-muted flex-1 text-[10.5px] font-semibold tracking-[0.2em] uppercase"
            >
              {t("productPage.size")}
            </p>
            {sizeChart ? (
              <button
                type="button"
                aria-expanded={chartOpen}
                aria-controls={chartId}
                onClick={() => setChartOpen((open) => !open)}
                className="text-gold hover:text-ink -my-2 py-2 text-[12px]"
              >
                {t(chartOpen ? "productPage.sizeChartHide" : "productPage.sizeChart")}
              </button>
            ) : (
              <Link href={routes.sizeGuide} className="text-gold hover:text-ink -my-2 py-2 text-[12px]">
                {t("productPage.sizeGuide")}
              </Link>
            )}
          </div>
          {sizeChart && chartOpen ? <SizeChart id={chartId} chart={sizeChart} /> : null}
          <div role="group" aria-labelledby={sizeLabelId} className="flex flex-wrap gap-2">
            {sizeVariants.map((variant) => (
              <SizeChip
                key={variant.id}
                size="md"
                selected={variant.size === size}
                disabled={variant.stock <= 0}
                aria-label={
                  variant.stock <= 0 ? t("productPage.sizeUnavailable", { size: variant.size }) : undefined
                }
                onClick={() => {
                  setSize(variant.size);
                  setFeedback(null);
                }}
              >
                {variant.size}
              </SizeChip>
            ))}
          </div>
          {selectedVariant?.stock_state === "low" ? (
            <p className="text-sale text-xs">{t("productPage.availability.low")}</p>
          ) : null}
          {fitVerdict ? (
            <p className="text-muted text-[12px]">{t(`productPage.fitHint.${fitVerdict}`)}</p>
          ) : null}
          <NotifyStock
            key={colorId ?? "none"}
            productSlug={productSlug}
            variants={sizeVariants.filter((variant) => variant.stock <= 0)}
          />
        </div>
      ) : null}

      <div ref={actionsRef} className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button
          className="h-[58px] w-full py-0 sm:w-auto sm:flex-1"
          onClick={() => add(false)}
          disabled={soldOut || busy}
          aria-describedby="purchase-feedback"
        >
          {addLabel}
        </Button>
        <div className="flex gap-3 sm:flex-1">
          <Button
            variant="outline"
            className="h-[58px] flex-1 py-0"
            onClick={() => add(true)}
            disabled={soldOut || busy}
            aria-describedby="purchase-feedback"
          >
            {t("productPage.actions.buyNow")}
          </Button>
          {favorite}
        </div>
      </div>
      <div id="purchase-feedback" aria-live="polite" className="-mt-2 min-h-5 text-[12.5px]">
        {feedback ? (
          <p className={feedback.tone === "error" ? "text-sale" : "text-success"}>
            {feedback.text}
            {feedback.tone === "success" ? (
              <>
                {" · "}
                <Link href={routes.cart} className="text-ink underline underline-offset-2">
                  {t("productPage.actions.goToCart")}
                </Link>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
      <div className="-mt-2 flex flex-col gap-2">
        <button
          type="button"
          onClick={askInDirect}
          className="border-ink hover:bg-ink hover:text-cream inline-flex h-[52px] w-full items-center justify-center gap-2.5 border text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors"
        >
          <InstagramIcon className="size-[18px]" />
          {t("productPage.contact.button")}
        </button>
        <p className="text-muted text-center text-[12px]">
          {contactHint ? (
            t("productPage.contact.copied")
          ) : (
            <>
              {t("productPage.contact.hint")} ·{" "}
              <a
                href={siteConfig.socials.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline underline-offset-2"
              >
                {t("productPage.contact.telegram")}
              </a>
            </>
          )}
        </p>
      </div>
      {showBar && !soldOut ? (
        <div className="bg-cream border-line fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
          <p className="text-[17px] font-semibold whitespace-nowrap">{formatPrice(price)}</p>
          <button
            type="button"
            onClick={askInDirect}
            aria-label={t("productPage.contact.button")}
            className="border-ink flex size-12 shrink-0 items-center justify-center border"
          >
            <InstagramIcon className="size-5" />
          </button>
          <Button className="h-12 flex-1 py-0" onClick={() => add(false)} disabled={busy}>
            {addLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
