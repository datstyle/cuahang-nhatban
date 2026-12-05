import { notificationService } from "./notificationService";

export type OrderStatus = "pending" | "processing" | "shipping" | "completed" | "cancelled";
export type OrderPaymentStatus = "paid" | "unpaid";

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  image: string;
  shopName: string;
  unitPrice: number;
  quantity: number;
  additionalService: string;
  additionalServiceFee: number;
}

export interface ShopOrder {
  id: string;
  userEmail: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: string;
  paymentStatus: OrderPaymentStatus;
  status: OrderStatus;
  subtotal: number;
  shippingTotal: number;
  additionalServiceTotal: number;
  total: number;
  items: OrderItemSnapshot[];
  createdAt: string;
  cancellationReason?: string;
}

const STORAGE_KEY = "japan-shop-orders";
export const ORDER_UPDATED_EVENT = "japan-shop-orders-updated";

const loadOrders = (): ShopOrder[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const orders: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(orders) ? (orders as ShopOrder[]) : [];
  } catch {
    return [];
  }
};

const saveOrders = (orders: ShopOrder[]): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    window.dispatchEvent(new Event(ORDER_UPDATED_EVENT));
    return true;
  } catch {
    return false;
  }
};

export const orderService = {
  getAll: loadOrders,

  getByUserEmail: (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    return loadOrders().filter((order) => order.userEmail.toLowerCase() === normalizedEmail);
  },

  create: (order: Omit<ShopOrder, "createdAt">): ShopOrder => {
    const createdOrder: ShopOrder = {
      ...order,
      createdAt: new Date().toISOString(),
    };
    if (!saveOrders([createdOrder, ...loadOrders()])) {
      throw new Error("Không thể lưu đơn hàng trên thiết bị này.");
    }
    notificationService.addOrderPlaced(createdOrder.userEmail, createdOrder.id);
    return createdOrder;
  },

  cancel: (orderId: string, reason: string): ShopOrder[] => {
    const currentOrders = loadOrders();
    const previousOrder = currentOrders.find((order) => order.id === orderId);
    const updatedOrders = currentOrders.map((order) =>
      order.id === orderId
        ? { ...order, status: "cancelled" as const, cancellationReason: reason }
        : order,
    );
    if (saveOrders(updatedOrders) && previousOrder?.status !== "cancelled" && previousOrder) {
      notificationService.addOrderStatusChanged(previousOrder.userEmail, orderId, "cancelled");
    }
    return updatedOrders;
  },

  updateStatus: (orderId: string, status: OrderStatus): ShopOrder[] => {
    const currentOrders = loadOrders();
    const previousOrder = currentOrders.find((order) => order.id === orderId);
    const updatedOrders = currentOrders.map((order) => {
      if (order.id !== orderId) return order;
      if (status === "cancelled") return { ...order, status };

      const updatedOrder = { ...order, status };
      delete updatedOrder.cancellationReason;
      return updatedOrder;
    });
    if (saveOrders(updatedOrders) && previousOrder && previousOrder.status !== status) {
      notificationService.addOrderStatusChanged(previousOrder.userEmail, orderId, status);
    }
    return updatedOrders;
  },
};
