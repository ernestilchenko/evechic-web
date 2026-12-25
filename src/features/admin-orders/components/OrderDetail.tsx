"use client";

import Link from "next/link";

import {
  AdminButton,
  AdminPageBody,
  AdminPageHeader,
  ErrorBlock,
  formatDateTime,
  LoadingBlock,
  Panel,
  StatusChip,
  Thumb,
} from "@/features/admin";
import { routes } from "@/data/routes";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";

import { ORDER_TRANSITIONS } from "../constants/orders";
import { useOrder } from "../hooks/useOrders";
import type { AdminOrder, ChipToneName, TimelineItem } from "../types";
import { OrderContactForm } from "./OrderContactForm";
import { OrderInvoices } from "./OrderInvoices";
import { OrderNotesForm } from "./OrderNotesForm";
import { OrderReceipts } from "./OrderReceipts";
import { OrderWaybill } from "./OrderWaybill";
import { MoneyText, NextAction, StageChip } from "./StageParts";
import { useStatusFlow } from "./useStatusFlow";

function TotalsRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div
      className={
        strong
          ? "border-admin-row flex justify-between border-t pt-3 text-[14px] font-semibold"
          : "flex justify-between"
      }
    >
      <dt className={strong ? undefined : "text-muted"}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function OrderItems({ order }: { order: AdminOrder }) {
  const { totals } = order;
  return (
    <Panel title={t("adminOrders.detail.items")} titleId="order-items">
      <ul className="flex flex-col">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="border-admin-row flex items-center gap-4 border-t py-3 first:border-t-0 first:pt-0"
          >
            <Thumb src={item.image} alt={item.product_name} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {item.product_id ? (
                <Link
                  href={routes.admin.product(item.product_id)}
                  className="hover:text-gold text-[12.5px] font-medium"
                >
                  {item.product_name}
                </Link>
              ) : (
                <span className="text-[12.5px] font-medium">{item.product_name}</span>
              )}
              <span className="text-placeholder text-[11px]">
                {t("adminOrders.detail.itemMeta", { sku: item.sku, color: item.color_name, size: item.size })}
              </span>
              {order.supplier_item_ids.includes(item.id) ? (
                <span className="bg-admin-warn-bg text-admin-warn w-fit rounded px-1.5 py-0.5 text-[10.5px] font-semibold">
                  {t("adminOrders.detail.supplierItem")}
                </span>
              ) : null}
            </div>
            <span className="text-muted text-[12px] whitespace-nowrap">
              {item.quantity} × {formatPrice(item.unit_price)}
            </span>
            <span className="w-[90px] text-right text-[12.5px] font-semibold whitespace-nowrap">
              {formatPrice(item.line_total)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="border-admin-row mt-4 flex flex-col gap-2 border-t pt-4 text-[12.5px]">
        <TotalsRow label={t("adminOrders.detail.subtotal")} value={formatPrice(totals.subtotal)} />
        {Number(totals.quantity_discount) > 0 ? (
          <TotalsRow
            label={t("adminOrders.detail.quantity")}
            value={`−${formatPrice(totals.quantity_discount)}`}
          />
        ) : null}
        {Number(totals.promo_discount) > 0 ? (
          <TotalsRow
            label={t("adminOrders.detail.promo", { code: totals.promo_code ?? "" })}
            value={`−${formatPrice(totals.promo_discount)}`}
          />
        ) : null}
        {Number(totals.loyalty_discount) > 0 ? (
          <TotalsRow
            label={t("adminOrders.detail.loyalty")}
            value={`−${formatPrice(totals.loyalty_discount)}`}
          />
        ) : null}
        {Number(totals.gift_card_amount) > 0 ? (
          <TotalsRow
            label={t("adminOrders.detail.giftCard", { code: totals.gift_card_code ?? "" })}
            value={`−${formatPrice(totals.gift_card_amount)}`}
          />
        ) : null}
        {Number(totals.bonuses_spent) > 0 ? (
          <TotalsRow
            label={t("adminOrders.detail.bonusesSpent")}
            value={`−${formatPrice(totals.bonuses_spent)}`}
          />
        ) : null}
        <TotalsRow
          label={t("adminOrders.detail.delivery")}
          value={
            totals.free_delivery ? t("adminOrders.detail.freeDelivery") : t("adminOrders.detail.carrierRates")
          }
        />
        <TotalsRow label={t("adminOrders.detail.total")} value={formatPrice(totals.total)} strong />
        {Number(totals.bonuses_earned) > 0 ? (
          <TotalsRow
            label={t("adminOrders.detail.bonusesEarned")}
            value={`+${formatPrice(totals.bonuses_earned)}`}
          />
        ) : null}
      </dl>
    </Panel>
  );
}

function NowPanel({
  order,
  onStatus,
}: {
  order: AdminOrder;
  onStatus: (number: number, status: "packed" | "returned") => void;
}) {
  return (
    <Panel title={t("adminOrders.detail.now")} titleId="order-now">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <StatusChip tone={order.stage.tone as ChipToneName} className="w-fit text-[11px]">
            {order.stage.label}
          </StatusChip>
          {order.stage.detail ? <p className="text-[13px]">{order.stage.detail}</p> : null}
          <p className="text-muted text-[12px]">
            {order.first_name} {order.last_name} · {order.phone} ·{" "}
            {order.admin_delivery_summary || order.delivery_summary}
          </p>
        </div>
        <NextAction order={order} onStatus={onStatus} />
      </div>
    </Panel>
  );
}

function MoneyPanel({ order }: { order: AdminOrder }) {
  const hasDetails = order.invoices.length > 0 || order.fiscal_receipts.length > 0;
  return (
    <Panel title={t("adminOrders.detail.money")} titleId="order-money">
      <ul className="flex flex-col gap-2.5 text-[13px]">
        {order.money.map((row) => (
          <li key={row.label} className="flex items-baseline justify-between gap-4">
            <span className="flex flex-col">
              <MoneyText text={row.label} state={row.state} />
              {row.at ? <span className="text-muted pl-5 text-[11px]">{formatDateTime(row.at)}</span> : null}
            </span>
            <span className="font-semibold whitespace-nowrap">{formatPrice(row.amount)}</span>
          </li>
        ))}
      </ul>
      <div className="border-admin-row mt-3 flex justify-between border-t pt-3 text-[12.5px]">
        <span className="text-muted">{t("adminOrders.detail.moneyTotal")}</span>
        <span className="font-semibold">{formatPrice(order.total)}</span>
      </div>
      {hasDetails ? (
        <details className="mt-3 text-[12.5px]">
          <summary className="text-muted hover:text-ink cursor-pointer">
            {t("adminOrders.detail.moneyDetails")}
          </summary>
          <div className="mt-3 flex flex-col gap-3">
            <OrderInvoices invoices={order.invoices} />
            <OrderReceipts receipts={order.fiscal_receipts} />
          </div>
        </details>
      ) : null}
    </Panel>
  );
}

function TimelinePanel({ items }: { items: TimelineItem[] }) {
  return (
    <Panel title={t("adminOrders.detail.timeline")} titleId="order-timeline">
      <ol className="border-admin-line flex flex-col gap-3 border-l pl-4 text-[12.5px]">
        {items.map((item, index) => (
          <li key={`${item.at}-${index}`} className="relative">
            <span aria-hidden="true" className="bg-gold absolute top-1.5 -left-[21px] h-2 w-2 rounded-full" />
            <span className="text-muted mr-2 whitespace-nowrap">{formatDateTime(item.at)}</span>
            <span>{item.text}</span>
            {item.actor ? <span className="text-muted"> · {item.actor}</span> : null}
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function SourcePanel({ lines }: { lines: AdminOrder["source"] }) {
  return (
    <Panel title={t("adminOrders.detail.source")} titleId="order-source">
      <dl className="flex flex-col gap-2.5 text-[12.5px]">
        {lines.map((line) => (
          <div key={line.label} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="text-muted sm:w-[150px] sm:shrink-0">{line.label}</dt>
            <dd>{line.value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

export function OrderDetail({ number }: { number: number }) {
  const { data: order, error, isLoading, refetch } = useOrder(number);
  const statusFlow = useStatusFlow();
  const back = { href: routes.admin.orders, label: t("adminOrders.title") };

  if (isLoading || !order) {
    return (
      <>
        <AdminPageHeader title={t("adminOrders.detail.title", { number })} back={back} />
        <AdminPageBody>
          {error ? <ErrorBlock error={error} onRetry={() => refetch()} /> : <LoadingBlock />}
        </AdminPageBody>
      </>
    );
  }

  const transitions = ORDER_TRANSITIONS[order.status];

  return (
    <>
      <AdminPageHeader
        title={t("adminOrders.detail.title", { number: order.number })}
        back={back}
        meta={
          <>
            <StageChip stage={order.stage} withDetail={false} />
            <span className="text-placeholder text-[11.5px]">{formatDateTime(order.created_at)}</span>
          </>
        }
      >
        {transitions.map((status) => (
          <AdminButton
            key={status}
            variant={status === "cancelled" || status === "returned" ? "danger" : "outline"}
            disabled={statusFlow.isPending}
            onClick={() => statusFlow.request(order.number, status)}
          >
            {t(`adminOrders.transition.${status}`)}
          </AdminButton>
        ))}
      </AdminPageHeader>
      <AdminPageBody>
        {order.return_reason ? (
          <p role="note" className="bg-admin-violet-bg text-admin-violet rounded px-4 py-3 text-[12.5px]">
            {t("adminOrders.detail.returnReason")}: {order.return_reason}
          </p>
        ) : null}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex min-w-0 flex-col gap-4">
            <NowPanel order={order} onStatus={statusFlow.request} />
            <MoneyPanel order={order} />
            <OrderItems order={order} />
            <TimelinePanel items={order.timeline} />
            <SourcePanel lines={order.source} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            {order.user_id ? (
              <Link
                href={routes.admin.customer(order.user_id)}
                className="border-admin-line hover:border-ink rounded-md border bg-white px-5 py-4 text-[12.5px]"
              >
                {t("adminOrders.detail.customerProfile")} →
              </Link>
            ) : null}
            <OrderWaybill order={order} />
            <OrderNotesForm key={`notes-${order.updated_at}`} order={order} />
            <OrderContactForm key={`contact-${order.updated_at}`} order={order} />
          </div>
        </div>
      </AdminPageBody>
      {statusFlow.dialog}
    </>
  );
}
