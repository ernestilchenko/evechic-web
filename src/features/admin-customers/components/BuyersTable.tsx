"use client";

import Link from "next/link";

import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { formatShortDate, StatusChip } from "@/features/admin";
import { routes } from "@/data/routes";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";

import type { BuyerRow } from "../types";

function ordersHref(phone: string) {
  return `${routes.admin.orders}?q=${encodeURIComponent(phone)}`;
}

export function BuyersTable({ rows }: { rows: BuyerRow[] }) {
  return (
    <Table>
      <THead>
        <tr>
          <Th>{t("adminCustomers.buyers.col.name")}</Th>
          <Th>{t("adminCustomers.buyers.col.phone")}</Th>
          <Th>{t("adminCustomers.buyers.col.city")}</Th>
          <Th>{t("adminCustomers.buyers.col.orders")}</Th>
          <Th title={t("adminCustomers.buyers.spentHint")}>{t("adminCustomers.buyers.col.spent")}</Th>
          <Th>{t("adminCustomers.buyers.col.first")}</Th>
          <Th>{t("adminCustomers.buyers.col.last")}</Th>
          <Th>{t("adminCustomers.buyers.col.account")}</Th>
        </tr>
      </THead>
      <TBody>
        {rows.map((row) => (
          <Tr key={row.phone}>
            <Td className="min-w-[180px]">
              <Link href={ordersHref(row.phone)} className="hover:text-gold font-medium">
                {row.full_name || row.phone}
              </Link>
              <span className="text-placeholder block text-[11px]">{row.email}</span>
            </Td>
            <Td className="whitespace-nowrap">{row.phone}</Td>
            <Td>{row.city || "—"}</Td>
            <Td className="whitespace-nowrap">
              <Link
                href={ordersHref(row.phone)}
                className="hover:text-gold underline-offset-2 hover:underline"
              >
                {row.orders_count}
              </Link>
              {row.lost_count > 0 ? (
                <span className="text-placeholder block text-[11px]">
                  {t("adminCustomers.buyers.lost", { count: row.lost_count })}
                </span>
              ) : null}
            </Td>
            <Td className="whitespace-nowrap">{formatPrice(row.total_spent)}</Td>
            <Td className="whitespace-nowrap">{formatShortDate(row.first_order_at)}</Td>
            <Td className="whitespace-nowrap">{formatShortDate(row.last_order_at)}</Td>
            <Td>
              {row.user_id ? (
                <Link href={routes.admin.customer(row.user_id)}>
                  <StatusChip tone="success">{t("adminCustomers.buyers.account")}</StatusChip>
                </Link>
              ) : (
                <StatusChip tone="neutral">{t("adminCustomers.buyers.guest")}</StatusChip>
              )}
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
