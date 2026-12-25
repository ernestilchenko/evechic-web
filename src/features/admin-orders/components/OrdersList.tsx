"use client";

import Link from "next/link";

import { EmptyState } from "@/components/ui/EmptyState";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { Tabs } from "@/components/ui/Tabs";
import {
  AdminButtonLink,
  AdminPageBody,
  AdminPageHeader,
  ErrorBlock,
  formatShortDate,
  LoadingBlock,
  Pagination,
  RowMenu,
  SearchField,
  useUrlState,
} from "@/features/admin";
import { routes } from "@/data/routes";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { t, tPlural } from "@/lib/i18n";

import { GROUP_QUEUES, ORDER_GROUPS, ORDER_TRANSITIONS } from "../constants/orders";
import { useOrders } from "../hooks/useOrders";
import type { OrderGroup, OrderQueue } from "../types";
import { MoneyText, NextAction, StageChip } from "./StageParts";
import { useStatusFlow } from "./useStatusFlow";

export function OrdersList() {
  const url = useUrlState();
  const group = (ORDER_GROUPS as string[]).includes(url.get("group"))
    ? (url.get("group") as OrderGroup)
    : "action";
  const queue = (GROUP_QUEUES[group] as string[]).includes(url.get("queue"))
    ? (url.get("queue") as OrderQueue)
    : "";
  const q = url.get("q");
  const page = url.getNumber("page", 1);
  const { data, error, isLoading, isFetching, refetch } = useOrders({ group, queue, q, page });
  const statusFlow = useStatusFlow();
  const counts = data?.data.queue_counts ?? {};
  const orders = data?.data.items ?? [];

  return (
    <>
      <AdminPageHeader title={t("adminOrders.title")}>
        <SearchField
          value={q}
          onChange={(value) => url.set({ q: value })}
          label={t("adminOrders.searchLabel")}
          placeholder={t("adminOrders.searchPlaceholder")}
        />
        <AdminButtonLink href={routes.admin.orderNew}>+ {t("adminOrders.create")}</AdminButtonLink>
      </AdminPageHeader>
      <AdminPageBody>
        <Tabs
          label={t("adminOrders.tabsLabel")}
          controls="orders-table"
          value={group}
          onChange={(value) => url.set({ group: value === "action" ? null : value, queue: null })}
          items={ORDER_GROUPS.map((value) => ({
            value,
            label: t(`adminOrders.groups.${value}`),
            count: counts[value],
          }))}
        />
        {q ? null : (
          <p className="text-muted -mt-2 mb-3 text-[12px]">{t(`adminOrders.groupHint.${group}`)}</p>
        )}
        {GROUP_QUEUES[group].length > 0 && !q ? (
          <div role="group" aria-label={t("adminOrders.queuesLabel")} className="mb-4 flex flex-wrap gap-2">
            <QueueChip active={!queue} onClick={() => url.set({ queue: null })}>
              {t("adminOrders.allInGroup")} · {counts[group] ?? 0}
            </QueueChip>
            {GROUP_QUEUES[group].map((value) => (
              <QueueChip
                key={value}
                active={queue === value}
                muted={!counts[value]}
                onClick={() => url.set({ queue: value })}
              >
                {t(`adminOrders.queues.${value}`)} · {counts[value] ?? 0}
              </QueueChip>
            ))}
          </div>
        ) : null}
        <section
          id="orders-table"
          aria-busy={isFetching}
          aria-label={t("adminOrders.tableLabel")}
          className="border-admin-line rounded-md border bg-white"
        >
          {isLoading ? <LoadingBlock /> : null}
          {error && !data ? <ErrorBlock error={error} onRetry={() => refetch()} /> : null}
          {data && orders.length === 0 ? (
            <EmptyState title={t("adminOrders.empty")} text={q ? t("adminOrders.emptySearch") : undefined} />
          ) : null}
          {orders.length > 0 ? (
            <Table>
              <THead>
                <tr>
                  <Th>{t("adminOrders.col.number")}</Th>
                  <Th>{t("adminOrders.col.customer")}</Th>
                  <Th>{t("adminOrders.col.items")}</Th>
                  <Th>{t("adminOrders.col.total")}</Th>
                  <Th>{t("adminOrders.col.money")}</Th>
                  <Th>{t("adminOrders.col.stage")}</Th>
                  <Th>{t("adminOrders.col.next")}</Th>
                  <Th>
                    <span className="sr-only">{t("adminOrders.col.actions")}</span>
                  </Th>
                </tr>
              </THead>
              <TBody>
                {orders.map((order) => (
                  <Tr key={order.number}>
                    <Td className="whitespace-nowrap">
                      <Link href={routes.admin.order(order.number)} className="hover:text-gold font-semibold">
                        {order.number}
                      </Link>
                      <span className="text-muted block text-[11px]">
                        {formatShortDate(order.created_at)}
                      </span>
                    </Td>
                    <Td className="min-w-[150px]">
                      {order.customer_name}
                      <span className="text-muted block text-[11px] whitespace-nowrap">{order.phone}</span>
                    </Td>
                    <Td className="min-w-[140px]">
                      {order.items_preview}
                      <span className="text-muted block text-[11px]">
                        {tPlural("adminOrders.itemsCount", order.items_count)}
                      </span>
                    </Td>
                    <Td className="whitespace-nowrap">{formatPrice(order.total)}</Td>
                    <Td className="min-w-[150px] text-[12.5px]">
                      <MoneyText text={order.money.text} state={order.money.state} />
                    </Td>
                    <Td className="min-w-[170px]">
                      <StageChip stage={order.stage} />
                    </Td>
                    <Td>
                      <NextAction order={order} onStatus={statusFlow.request} />
                    </Td>
                    <Td className="text-right">
                      <RowMenu
                        label={t("adminOrders.rowActions", { number: order.number })}
                        items={[
                          { label: t("adminOrders.open"), href: routes.admin.order(order.number) },
                          ...ORDER_TRANSITIONS[order.status].map((status) => ({
                            label: t(`adminOrders.transition.${status}`),
                            tone:
                              status === "cancelled" || status === "returned"
                                ? ("danger" as const)
                                : ("default" as const),
                            onSelect: () => statusFlow.request(order.number, status),
                          })),
                        ]}
                      />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          ) : null}
          {data && data.pagination.count > 0 ? (
            <Pagination
              pagination={data.pagination}
              onChange={(next) => url.set({ page: next === 1 ? null : next })}
              summary={({ from, to, count }) => tPlural("adminOrders.summary", count, { from, to })}
            />
          ) : null}
        </section>
      </AdminPageBody>
      {statusFlow.dialog}
    </>
  );
}

function QueueChip({
  active,
  muted,
  onClick,
  children,
}: {
  active: boolean;
  muted?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
        active ? "border-ink bg-ink text-white" : "border-admin-line hover:border-ink bg-white",
        muted && !active && "text-muted",
      )}
    >
      {children}
    </button>
  );
}
