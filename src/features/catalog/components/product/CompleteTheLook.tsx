"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { routes } from "@/data/routes";
import { feedItemId, metaAddToCart, reportAddToCart, track } from "@/features/analytics";
import { useCart } from "@/features/cart";
import { apiErrorText } from "@/lib/apiMessage";
import type { ProductDetail } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";

/** "Доповніть образ": one accessory (the belt) next to the buy button, added to the cart in one tap. */
export function CompleteTheLook({ accessory }: { accessory: ProductDetail }) {
  const { addItem, cart } = useCart();
  const available = accessory.variants.filter((variant) => variant.stock > 0);
  const [variantId, setVariantId] = useState(available[0]?.id ?? null);
  const [error, setError] = useState<string | null>(null);
  const variant = available.find((item) => item.id === variantId) ?? available[0];
  if (!variant) return null;

  const inCart = Boolean(cart?.items.some((item) => item.variant_id === variant.id));
  const image =
    accessory.images.find((item) => item.color === variant.color.id)?.url ?? accessory.main_image ?? null;

  const add = async () => {
    setError(null);
    try {
      await addItem.mutateAsync({ variantId: variant.id });
      track("add_to_cart", { productId: accessory.id });
      reportAddToCart(feedItemId(accessory.sku, variant.id), accessory.price);
      metaAddToCart(feedItemId(accessory.sku, variant.id), accessory.price);
    } catch (problem) {
      setError(apiErrorText(problem, "productPage.messages.error"));
    }
  };

  return (
    <section aria-labelledby="complete-look-title" className="border-line flex flex-col gap-3 border p-4">
      <h2
        id="complete-look-title"
        className="text-muted text-[10.5px] font-semibold tracking-[0.2em] uppercase"
      >
        {t("productPage.completeLook.title")}
      </h2>
      <div className="flex items-center gap-4">
        <Link href={routes.product(accessory.slug)} className="bg-sand relative block h-[84px] w-16 shrink-0">
          {image ? (
            <Image src={image} alt={accessory.name} fill sizes="64px" className="object-cover" />
          ) : null}
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="flex flex-wrap items-baseline gap-x-2.5 text-[13px]">
            <Link href={routes.product(accessory.slug)} className="hover:text-gold font-medium">
              {accessory.name}
            </Link>
            <span className="font-semibold">{formatPrice(accessory.price)}</span>
          </p>
          {available.length > 1 ? (
            <div
              role="group"
              aria-label={t("productPage.completeLook.color")}
              className="flex items-center gap-2"
            >
              {available.map((item) => (
                <ColorSwatch
                  key={item.id}
                  hex={item.color.hex}
                  label={item.color.name}
                  selected={item.id === variant.id}
                  onClick={() => setVariantId(item.id)}
                />
              ))}
              <span className="text-muted text-[11.5px]">{variant.color.name}</span>
            </div>
          ) : null}
        </div>
        {inCart ? (
          <Link
            href={routes.cart}
            className="border-ink text-ink inline-flex h-10 shrink-0 items-center border px-3.5 text-[10.5px] font-semibold tracking-[0.12em] uppercase"
          >
            {t("productPage.completeLook.inCart")}
          </Link>
        ) : (
          <button
            type="button"
            onClick={add}
            disabled={addItem.isPending}
            className="bg-ink text-cream hover:bg-ink/85 inline-flex h-10 shrink-0 items-center px-4 text-[10.5px] font-semibold tracking-[0.12em] uppercase transition-colors disabled:cursor-wait disabled:opacity-70"
          >
            {addItem.isPending ? t("productPage.actions.adding") : t("productPage.completeLook.add")}
          </button>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-sale text-[12px]">
          {error}
        </p>
      ) : null}
    </section>
  );
}
