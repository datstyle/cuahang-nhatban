import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { AdminOutletContext } from "../../layouts/AdminLayout";
import { ORDER_UPDATED_EVENT, orderService } from "../../services/orderService";
import type { OrderStatus, ShopOrder } from "../../services/orderService";
import { normalizeSearch } from "../../utils/normalizeSearch";

type OrderFilter =
  | "all"
  | "awaiting-confirmation"
  | "awaiting-pickup"
  | "shipping"
  | "delivered"
  | "cancelled"
  | "refund"
  | "reviewed";

const FILTERS: { id: OrderFilter; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "awaiting-confirmation", label: "Chờ xác nhận" },
  { id: "awaiting-pickup", label: "Chờ lấy hàng" },
  { id: "shipping", label: "Chờ giao hàng" },
  { id: "delivered", label: "Đã giao" },
  { id: "cancelled", label: "Đã hủy" },
  { id: "refund", label: "Yêu cầu hoàn tiền" },
  { id: "reviewed", label: "Đã đánh giá" },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  processing: "Chờ lấy hàng",
  shipping: "Chờ giao hàng",
  completed: "Đã giao",
  cancelled: "Đã hủy",
};

const getOrderTab = (order: ShopOrder): OrderFilter => {
  if (order.status === "cancelled") return "cancelled";
  if (order.status === "shipping") return "shipping";
  if (order.status === "completed") return "delivered";
  if (order.status === "processing") return "awaiting-pickup";
  return "awaiting-confirmation";
};

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat("vi-VN").format(price)} ₫`;

const formatDate = (value: string) => {
  const date = new Date(value);
  return {
    date: date.toLocaleDateString("vi-VN"),
    time: date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
  };
};

export default function AdminOrdersPage() {
  const { searchTerm } = useOutletContext<AdminOutletContext>();
  const [orders, setOrders] = useState<ShopOrder[]>(orderService.getAll);
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("all");
  const [selectedOrder, setSelectedOrder] = useState<ShopOrder | null>(null);
  const [statusDraft, setStatusDraft] = useState<OrderStatus>("pending");

  useEffect(() => {
    const syncOrders = () => setOrders(orderService.getAll());
    window.addEventListener("storage", syncOrders);
    window.addEventListener(ORDER_UPDATED_EVENT, syncOrders);
    return () => {
      window.removeEventListener("storage", syncOrders);
      window.removeEventListener(ORDER_UPDATED_EVENT, syncOrders);
    };
  }, []);

  const openOrderDetails = (order: ShopOrder) => {
    setSelectedOrder(order);
    setStatusDraft(order.status);
  };

  const updateOrderStatus = () => {
    if (!selectedOrder || selectedOrder.status === statusDraft) return;

    const updatedOrders = orderService.updateStatus(selectedOrder.id, statusDraft);
    const updatedOrder = updatedOrders.find((order) => order.id === selectedOrder.id);
    setOrders(updatedOrders);
    if (updatedOrder) {
      setSelectedOrder(updatedOrder);
      setStatusDraft(updatedOrder.status);
    }
  };

  const normalizedSearch = normalizeSearch(searchTerm.trim());
  const visibleOrders = orders.filter((order) => {
    const matchesFilter = activeFilter === "all" || getOrderTab(order) === activeFilter;
    const searchableText = normalizeSearch(
      `${order.id} ${order.customerName} ${order.phone}`,
    );
    const matchesSearch =
      !normalizedSearch ||
      searchableText.includes(normalizedSearch);

    return matchesFilter && matchesSearch;
  });

  return (
    <section className="admin-orders">
      <div className="admin-order-panel">
        <div className="admin-order-tabs" role="tablist" aria-label="Lọc đơn hàng">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter.id}
              data-sound-hover="true"
              data-sound-click="true"
              className={activeFilter === filter.id ? "active" : ""}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-order-table">
            <thead>
              <tr>
                <th>Mã đơn hàng</th>
                <th>Họ và tên</th>
                <th>Loại thanh toán</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Ngày đặt</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => {
                const date = formatDate(order.createdAt);

                return (
                  <tr key={order.id}>
                    <td><strong>#{order.id}</strong></td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <span className="admin-customer-phone">{order.phone}</span>
                    </td>
                    <td>{order.paymentMethod}</td>
                    <td><strong>{formatPrice(order.total)}</strong></td>
                    <td>
                      <span className={`admin-status status-${order.status}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td>
                      {date.date}
                      <span className="admin-order-time">{date.time}</span>
                    </td>
                    <td>
                      <button
                        className="admin-detail-button"
                        type="button"
                        onClick={() => openOrderDetails(order)}
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                );
              })}
              {visibleOrders.length === 0 && (
                <tr>
                  <td className="admin-empty" colSpan={7}>
                    {orders.length === 0
                      ? "Chưa có đơn hàng nào."
                      : "Không tìm thấy đơn hàng phù hợp."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setSelectedOrder(null)}>
          <section
            className="admin-order-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header>
              <h2 id="order-modal-title">Chi tiết đơn hàng</h2>
              <button type="button" aria-label="Đóng" onClick={() => setSelectedOrder(null)}>×</button>
            </header>
            <dl>
              <dt>Mã đơn</dt><dd>#{selectedOrder.id}</dd>
              <dt>Khách hàng</dt><dd>{selectedOrder.customerName}</dd>
              <dt>Số điện thoại</dt><dd>{selectedOrder.phone}</dd>
              <dt>Địa chỉ</dt><dd>{selectedOrder.address}</dd>
              <dt>Thanh toán</dt>
              <dd>{selectedOrder.paymentMethod} · {selectedOrder.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}</dd>
              <dt>Trạng thái</dt><dd>{STATUS_LABELS[selectedOrder.status]}</dd>
              <dt>Sản phẩm</dt>
              <dd>
                {selectedOrder.items.map((item) => (
                  <div key={item.productId}>
                    {item.name} × {item.quantity} — {formatPrice(item.unitPrice * item.quantity)}
                  </div>
                ))}
              </dd>
              <dt>Tổng tiền</dt><dd>{formatPrice(selectedOrder.total)}</dd>
              <dt>Ngày đặt</dt><dd>{formatDate(selectedOrder.createdAt).date} {formatDate(selectedOrder.createdAt).time}</dd>
            </dl>
            {selectedOrder.status !== "cancelled" && (
              <div className="admin-order-status-editor">
                <label htmlFor="admin-order-status">Cập nhật trạng thái đơn hàng</label>
                <div>
                  <select
                    id="admin-order-status"
                    value={statusDraft}
                    onChange={(event) => setStatusDraft(event.target.value as OrderStatus)}
                  >
                    {Object.entries(STATUS_LABELS)
                      .filter(([status]) => status !== "cancelled")
                      .map(([status, label]) => (
                        <option key={status} value={status}>{label}</option>
                      ))}
                  </select>
                  <button
                    type="button"
                    className="admin-detail-button admin-status-save"
                    disabled={statusDraft === selectedOrder.status}
                    onClick={updateOrderStatus}
                  >
                    Lưu trạng thái
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
