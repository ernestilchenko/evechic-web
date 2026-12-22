"use client";

import { useQuantitySale } from "@/components/festive/useFestive";
import { t } from "@/lib/i18n";

export function QuantitySaleNote() {
  const sale = useQuantitySale();
  if (!sale) return null;
  return (
    <p className="bg-sand text-ink px-3.5 py-2.5 text-[12.5px] font-medium">
      {t("productPage.quantitySale")}
    </p>
  );
}
