import type { components } from "@/lib/api/schema";

type Schemas = components["schemas"];

export type AdminOrderRow = Schemas["AdminOrderList"];
export type AdminOrder = Schemas["AdminOrderDetail"];
export type AdminOrderUpdate = Schemas["PatchedAdminOrderUpdateRequest"];
export type AdminOrderCreate = Schemas["AdminOrderCreateRequest"];
export type CheckoutResult = Schemas["CheckoutResult"];
export type MonobankInvoice = Schemas["MonobankInvoice"];
export type FiscalReceipt = Schemas["FiscalReceipt"];
export type DeliveryMethod = Schemas["DeliveryMethodEnum"];
export type PaymentMethod = Schemas["PaymentMethodEnum"];
export type PaymentStatus = Schemas["PaymentStatusEnum"];
export type InvoiceStatus = Schemas["InvoiceStatusEnum"];
export type ProductRow = Schemas["AdminProductRow"];
export type ProductDetail = Schemas["AdminProductDetail"];

export type OrderTab =
  "all" | "new" | "packed" | "shipped" | "completed" | "cancelled" | "return_requested" | "returned";

export type OrderGroup = "action" | "progress" | "closed" | "all";

export type OrderQueue =
  | "to_pack"
  | "needs_waybill"
  | "not_handed"
  | "awaiting_payment"
  | "at_branch_long"
  | "refused"
  | "return_requested"
  | "in_transit"
  | "at_branch"
  | "received"
  | "cancelled"
  | "returned";

export type OrderStage = Schemas["OrderStage"];
export type MoneyRow = Schemas["MoneyRow"];
export type TimelineItem = Schemas["TimelineItem"];
export type ChipToneName = "info" | "warn" | "success" | "danger" | "violet" | "neutral";

export type OrderListResult = {
  items: AdminOrderRow[];
  counts: Partial<Record<OrderTab, number>>;
  queue_counts: Partial<Record<OrderQueue | OrderGroup, number>>;
};

export type OrderListParams = {
  group: OrderGroup;
  queue: OrderQueue | "";
  q: string;
  page: number;
};

export type DraftLine = {
  variantId: number;
  productName: string;
  sku: string;
  color: string;
  size: string;
  price: string;
  stock: number;
  quantity: number;
};
