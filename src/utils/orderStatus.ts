import type { OrderStatus } from "../services/orderService";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  processing: "Chờ lấy hàng",
  shipping: "Chờ giao hàng",
  completed: "Đã giao",
  cancelled: "Đã hủy",
};

export const ORDER_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "awaiting-confirmation", label: ORDER_STATUS_LABELS.pending },
  { id: "awaiting-pickup", label: ORDER_STATUS_LABELS.processing },
  { id: "shipping", label: ORDER_STATUS_LABELS.shipping },
  { id: "delivered", label: ORDER_STATUS_LABELS.completed },
  { id: "cancelled", label: ORDER_STATUS_LABELS.cancelled },
  { id: "refund", label: "Yêu cầu hoàn tiền" },
  { id: "reviewed", label: "Đã đánh giá" },
] as const;

export type OrderTab = (typeof ORDER_TABS)[number]["id"];

export function getOrderTab(status: OrderStatus): OrderTab {
  switch (status) {
    case "cancelled":
    case "shipping":
      return status;
    case "completed":
      return "delivered";
    case "processing":
      return "awaiting-pickup";
    default:
      return "awaiting-confirmation";
  }
}
