import { Link, useLocation } from "react-router-dom";
import useAuth from "../../types/useAuth";
import { orderService } from "../../services/orderService";
import type { OrderStatus } from "../../services/orderService";
import "../../css/Orders.css";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  processing: "Đang xử lý",
  shipping: "Đang giao hàng",
  completed: "Giao hàng thành công",
  cancelled: "Đã hủy đơn hàng",
};

const formatVnd = (amount: number) => `${amount.toLocaleString("vi-VN")} ₫`;

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

export default function OrdersPage() {
  const { user } = useAuth();
  const location = useLocation();
  const justPlacedOrderId = (location.state as { justPlacedOrderId?: string } | null)
    ?.justPlacedOrderId;
  const orders = user?.email ? orderService.getByUserEmail(user.email) : [];
  const justPlacedOrder = orders.find((order) => order.id === justPlacedOrderId);

  return (
    <main className="orders-page">
      <header className="orders-page-header">
        <div>
          <h1>Đơn mua</h1>
          <p>Theo dõi các đơn hàng của bạn</p>
        </div>
        <Link to="/products">Tiếp tục mua sắm</Link>
      </header>

      {justPlacedOrder?.paymentStatus === "paid" && (
        <div className="orders-success-message" role="status">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          Thanh toán thành công. Đơn hàng #{justPlacedOrder.id} đã được ghi nhận.
        </div>
      )}

      {orders.length === 0 ? (
        <section className="orders-empty">
          <i className="bi bi-receipt" aria-hidden="true" />
          <p>Bạn chưa có đơn hàng nào.</p>
          <Link to="/products">Khám phá sản phẩm</Link>
        </section>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="orders-card" key={order.id}>
              <header className="orders-card-header">
                <strong>Đơn hàng #{order.id}</strong>
                <span className={`orders-status orders-status-${order.status}`}>
                  {STATUS_LABELS[order.status]}
                </span>
              </header>

              <div className="orders-card-meta">
                <span>{formatDate(order.createdAt)}</span>
                <span>
                  {order.paymentMethod} · {order.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
                </span>
              </div>

              <div className="orders-card-items">
                {order.items.map((item) => (
                  <div className="orders-card-item" key={item.productId}>
                    {item.image ? (
                      <img src={item.image} alt="" />
                    ) : (
                      <span className="orders-item-placeholder">
                        <i className="bi bi-image" aria-hidden="true" />
                      </span>
                    )}
                    <div>
                      <strong>{item.name}</strong>
                      <span>Số lượng: {item.quantity}</span>
                      {item.additionalServiceFee > 0 && (
                        <span>{item.additionalService}: {formatVnd(item.additionalServiceFee)}</span>
                      )}
                    </div>
                    <strong>{formatVnd(item.unitPrice * item.quantity)}</strong>
                  </div>
                ))}
              </div>

              <footer className="orders-card-footer">
                <span>Phí vận chuyển: {formatVnd(order.shippingTotal)}</span>
                <strong>Tổng thanh toán: {formatVnd(order.total)}</strong>
              </footer>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
