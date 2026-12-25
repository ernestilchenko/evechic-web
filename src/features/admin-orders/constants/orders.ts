import type { OrderStatus } from "@/features/admin";

import type { DeliveryMethod, OrderGroup, OrderQueue, OrderTab, PaymentMethod } from "../types";

export const ORDER_GROUPS: OrderGroup[] = ["action", "progress", "closed", "all"];

export const GROUP_QUEUES: Record<OrderGroup, OrderQueue[]> = {
  action: [
    "to_pack",
    "needs_waybill",
    "not_handed",
    "awaiting_payment",
    "at_branch_long",
    "refused",
    "return_requested",
  ],
  progress: ["in_transit", "at_branch"],
  closed: ["received", "cancelled", "returned"],
  all: [],
};

export const ORDER_TABS: OrderTab[] = [
  "all",
  "new",
  "packed",
  "shipped",
  "completed",
  "cancelled",
  "return_requested",
  "returned",
];

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  new: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["completed", "returned"],
  completed: ["return_requested"],
  cancelled: [],
  return_requested: ["returned", "completed"],
  returned: [],
};

export const DESTRUCTIVE_STATUSES: OrderStatus[] = ["cancelled", "returned"];

export const DELIVERY_METHODS: DeliveryMethod[] = ["np_branch", "np_locker", "np_courier"];
export const PAYMENT_METHODS: PaymentMethod[] = ["card", "cod"];
export const ORDERS_PAGE_SIZE = 20;

export const orderKeys = {
  all: ["admin", "orders"] as const,
  list: (params: object) => ["admin", "orders", "list", params] as const,
  detail: (number: number) => ["admin", "orders", "detail", number] as const,
  productSearch: (q: string) => ["admin", "orders", "product-search", q] as const,
  productVariants: (id: number) => ["admin", "orders", "product-variants", id] as const,
};
