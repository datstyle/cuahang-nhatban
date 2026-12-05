import { settingsService } from "./settingsService";
import type { OrderStatus } from "./orderService";

export type NotificationKind = "order-placed" | "order-status" | "order-cancelled";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  orderId: string;
  status?: OrderStatus;
  createdAt: string;
  read: boolean;
}

export const NOTIFICATION_UPDATED_EVENT = "japan-shop-notifications-updated";

const getStorageKey = (email: string) =>
  `japan-shop-notifications:${email.trim().toLowerCase()}`;

const loadForUser = (email: string): NotificationItem[] => {
  if (!email.trim()) return [];

  try {
    const raw = localStorage.getItem(getStorageKey(email));
    const saved: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(saved) ? (saved as NotificationItem[]) : [];
  } catch {
    return [];
  }
};

const saveForUser = (email: string, items: NotificationItem[]) => {
  if (!email.trim()) return;

  try {
    localStorage.setItem(getStorageKey(email), JSON.stringify(items));
    window.dispatchEvent(new Event(NOTIFICATION_UPDATED_EVENT));
  } catch {
    return;
  }
};

const addOrderNotification = (
  email: string,
  notification: Pick<NotificationItem, "kind" | "orderId"> & { status?: OrderStatus },
) => {
  if (!email.trim() || !settingsService.load(email).notifications.orderUpdates) return;

  const item: NotificationItem = {
    ...notification,
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
    createdAt: new Date().toISOString(),
    read: false,
  };

  saveForUser(email, [item, ...loadForUser(email)].slice(0, 100));
};

export const notificationService = {
  getForUser: loadForUser,

  addOrderPlaced: (email: string, orderId: string) =>
    addOrderNotification(email, { kind: "order-placed", orderId }),

  addOrderStatusChanged: (email: string, orderId: string, status: OrderStatus) =>
    addOrderNotification(email, {
      kind: status === "cancelled" ? "order-cancelled" : "order-status",
      orderId,
      status,
    }),

  markRead: (email: string, id: string) => {
    const updated = loadForUser(email).map((item) =>
      item.id === id ? { ...item, read: true } : item,
    );
    saveForUser(email, updated);
  },

  markAllRead: (email: string) => {
    const updated = loadForUser(email).map((item) => ({ ...item, read: true }));
    saveForUser(email, updated);
  },
};
