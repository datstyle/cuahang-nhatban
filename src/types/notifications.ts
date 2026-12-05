export type NotifyTab = "all" | "order";

interface NotificationTab {
  key: NotifyTab;
}

export const NOTIFY_TABS: NotificationTab[] = [
  { key: "all" },
  { key: "order" },
];
