import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useClickOutside from "../menu/useClickOutside";
import TopBarButton from "../menu/TopBarButton";
import { NOTIFY_TABS } from "../../types/notifications";
import type { NotifyTab } from "../../types/notifications";
import useAuth from "../../types/useAuth";
import useLanguage from "../../hooks/useLanguage";
import { notificationService } from "../../services/notificationService";
import type { NotificationItem } from "../../services/notificationService";
import type { OrderStatus } from "../../services/orderService";
import type { TranslationKey } from "../../i18n/translations";
import type { Lang } from "../../types";

const STATUS_KEYS: Record<OrderStatus, TranslationKey> = {
  pending: "notify.statusPending",
  processing: "notify.statusProcessing",
  shipping: "notify.statusShipping",
  completed: "notify.statusCompleted",
  cancelled: "notify.statusCancelled",
};

const DATE_LOCALES: Record<Lang, string> = {
  vi: "vi-VN",
  en: "en-US",
  ja: "ja-JP",
};

export default function NotifyMenu() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const email = user?.email?.trim().toLowerCase() ?? "";
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<NotifyTab>("all");
  const [items, setItems] = useState<NotificationItem[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  const syncNotifications = useCallback(() => {
    setItems(email ? notificationService.getForUser(email) : []);
  }, [email]);

  const close = useCallback(() => setOpen(false), []);
  useClickOutside(wrapRef, close);

  useEffect(() => {
    syncNotifications();
    window.addEventListener("storage", syncNotifications);
    window.addEventListener("japan-shop-notifications-updated", syncNotifications);

    return () => {
      window.removeEventListener("storage", syncNotifications);
      window.removeEventListener("japan-shop-notifications-updated", syncNotifications);
    };
  }, [syncNotifications]);

  const unreadCount = items.filter((item) => !item.read).length;
  const shown = items.filter((item) => tab === "all" || item.kind.startsWith("order-"));

  const getTitle = (item: NotificationItem) => {
    if (item.kind === "order-placed") return t("notify.orderPlaced");
    if (item.kind === "order-cancelled") return t("notify.orderCancelled");
    return t("notify.orderUpdated");
  };

  const getMessage = (item: NotificationItem) => {
    if (item.kind === "order-placed") {
      return t("notify.orderPlacedBody", { orderId: item.orderId });
    }
    if (item.kind === "order-cancelled") {
      return t("notify.orderCancelledBody", { orderId: item.orderId });
    }

    const statusKey = STATUS_KEYS[item.status ?? "pending"];
    return t("notify.orderUpdatedBody", {
      orderId: item.orderId,
      status: t(statusKey),
    });
  };

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(DATE_LOCALES[language], {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));

  const markAllRead = () => {
    if (!email || unreadCount === 0) return;
    notificationService.markAllRead(email);
  };

  const openNotification = (item: NotificationItem) => {
    if (email && !item.read) notificationService.markRead(email, item.id);
    close();
    navigate("/products");
  };

  return (
    <div className="notify-wrap" ref={wrapRef}>
      <TopBarButton
        icon="bi-bell"
        label={t("notify.title")}
        className={open ? "active" : ""}
        badge={unreadCount}
        onClick={() => setOpen((value) => !value)}
      />

      {open && (
        <div className="notify-popup">
          <div className="notify-head">
            <h5>{t("notify.title")}</h5>
            <div className="notify-actions">
              <button
                type="button"
                title={unreadCount ? t("notify.markRead") : t("notify.markedRead")}
                aria-label={unreadCount ? t("notify.markRead") : t("notify.markedRead")}
                disabled={unreadCount === 0}
                data-sound-hover="true"
                data-sound-click="true"
                onClick={markAllRead}
              >
                <i className="bi bi-check2-all" />
              </button>
              <button
                type="button"
                title={t("notify.close")}
                aria-label={t("notify.close")}
                data-sound-hover="true"
                data-sound-click="true"
                onClick={close}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>
          </div>

          <div className="notify-tabs">
            {NOTIFY_TABS.map((tabOption) => (
              <button
                key={tabOption.key}
                type="button"
                className={tab === tabOption.key ? "on" : ""}
                data-sound-hover="true"
                data-sound-click="true"
                onClick={() => setTab(tabOption.key)}
              >
                {tabOption.key === "all" ? t("notify.all") : t("notify.orders")}
              </button>
            ))}
          </div>

          <div className="notify-body">
            {shown.length === 0 ? (
              <div className="notify-empty">
                <i className="bi bi-inbox" />
                <span>{t("notify.empty")}</span>
              </div>
            ) : (
              shown.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`notify-item${item.read ? "" : " unread"}`}
                  data-sound-hover="true"
                  data-sound-click="true"
                  onClick={() => openNotification(item)}
                >
                  <span className="notify-item-title">
                    <i className={`bi ${item.read ? "bi-bell" : "bi-bell-fill"}`} />
                    {getTitle(item)}
                  </span>
                  <span className="notify-item-message">{getMessage(item)}</span>
                  <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
