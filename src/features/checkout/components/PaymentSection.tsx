"use client";

import { useEffect } from "react";

import Link from "next/link";

import { RadioCard } from "@/components/ui/RadioCard";
import { routes } from "@/data/routes";
import { codAvailable, partsAvailable } from "@/features/payments/paymentOptions";
import { usePaymentOptions } from "@/features/payments/usePaymentOptions";
import type { PaymentMethod } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";
import { PaymentLogos } from "@/components/ui/BrandLogos";

import { PAYMENT_METHODS } from "../constants/options";
import type { CheckoutForm } from "../hooks/useCheckoutForm";
import { FormSection } from "./FormSection";

type PaymentSectionProps = Pick<CheckoutForm, "values" | "setField"> & { disabled: boolean; payable: number };

export function PaymentSection({ values, setField, disabled, payable }: PaymentSectionProps) {
  const options = usePaymentOptions();
  const showParts = partsAvailable(options.data, payable);
  const showCod = codAvailable(options.data, payable);
  const prepayment = Number(options.data?.cod_prepayment ?? 0);
  const methods: PaymentMethod[] = [
    ...PAYMENT_METHODS,
    ...(showCod ? (["cod"] as PaymentMethod[]) : []),
    ...(showParts ? (["parts"] as PaymentMethod[]) : []),
  ];
  const parts = options.data?.parts;
  const selectedButHidden =
    !options.isLoading &&
    ((values.payment_method === "parts" && !showParts) || (values.payment_method === "cod" && !showCod));
  useEffect(() => {
    if (selectedButHidden) setField("payment_method", "card");
  }, [selectedButHidden, setField]);
  const description = (option: PaymentMethod) => {
    if (option === "parts" && parts) {
      return t("checkout.payment.partsHint", {
        min: formatPrice(parts.min_amount),
        counts: parts.counts.join("/"),
      });
    }
    if (option === "cod" && prepayment > 0) {
      return t("checkout.payment.codPrepaymentHint", {
        prepayment: formatPrice(prepayment),
        rest: formatPrice(Math.max(0, payable - prepayment)),
      });
    }
    return t(`checkout.payment.${option}Hint` as "checkout.payment.cardHint");
  };
  return (
    <FormSection title={t("checkout.payment.title")}>
      <div role="radiogroup" aria-label={t("checkout.payment.title")} className="flex flex-col gap-3">
        {methods.map((option) => (
          <RadioCard
            key={option}
            name="payment_method"
            value={option}
            checked={values.payment_method === option}
            onChange={() => setField("payment_method", option)}
            disabled={disabled}
            label={t(`checkout.payment.${option}`)}
            description={description(option)}
          />
        ))}
      </div>
      <PaymentLogos tone="light" />
      {values.payment_method === "cod" && prepayment > 0 ? (
        <p className="text-muted text-[12px] leading-relaxed">{t("checkout.payment.codPrepaymentNote")}</p>
      ) : null}
      {values.payment_method === "parts" ? (
        <p className="text-muted text-[12px]">
          {t("checkout.payment.partsPhoneNote")}{" "}
          <Link href={routes.installments} target="_blank" className="text-ink underline underline-offset-2">
            {t("checkout.payment.partsTerms")}
          </Link>
        </p>
      ) : null}
    </FormSection>
  );
}
