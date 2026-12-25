import { AdminButton, AdminButtonLink, StatusChip } from "@/features/admin";
import { routes } from "@/data/routes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";

import type { AdminOrderRow, ChipToneName, OrderStage } from "../types";

const MONEY_TONES: Record<string, string> = {
  paid: "text-admin-success",
  partial: "text-admin-success",
  waiting: "text-admin-warn",
  failed: "text-admin-danger",
  refunded: "text-admin-violet",
  cancelled: "text-muted",
};

const MONEY_ICONS: Record<string, string> = {
  paid: "✓",
  partial: "◐",
  waiting: "⏳",
  failed: "✕",
  refunded: "↩",
  cancelled: "—",
};

export function StageChip({ stage, withDetail = true }: { stage: OrderStage; withDetail?: boolean }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <StatusChip tone={stage.tone as ChipToneName}>{stage.label}</StatusChip>
      {withDetail && stage.detail ? (
        <span className="text-muted text-[11px] leading-snug">{stage.detail}</span>
      ) : null}
    </div>
  );
}

export function MoneyText({ text, state, className }: { text: string; state: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1.5", MONEY_TONES[state] ?? "text-ink", className)}>
      <span aria-hidden="true">{MONEY_ICONS[state] ?? ""}</span>
      <span>{text}</span>
    </span>
  );
}

export function NextAction({
  order,
  onStatus,
}: {
  order: Pick<AdminOrderRow, "number" | "stage">;
  onStatus: (number: number, status: "packed" | "returned") => void;
}) {
  const action = order.stage.action;
  if (action === "waybill") {
    return (
      <AdminButtonLink
        href={routes.admin.order(order.number)}
        variant="outline"
        className="whitespace-nowrap"
      >
        {t("adminOrders.nextAction.waybill")}
      </AdminButtonLink>
    );
  }
  if (action === "packed" || action === "returned") {
    return (
      <AdminButton
        variant={action === "returned" ? "outline" : "primary"}
        className="whitespace-nowrap"
        onClick={() => onStatus(order.number, action)}
      >
        {t(`adminOrders.nextAction.${action}`)}
      </AdminButton>
    );
  }
  return null;
}
