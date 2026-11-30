import { useEffect, useMemo, useState } from "react";
import { ORDER_UPDATED_EVENT, orderService } from "../../services/orderService";
import type { OrderStatus, ShopOrder } from "../../services/orderService";
import { ProductService } from "../../services/productService";
import type { Product } from "../../types";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import { getErrorMessage } from "../../utils/errors";
import "../../css/AdminStats.css";

const CHART_DAYS = 7;
const LOW_STOCK_LIMIT = 5;
const TOP_PRODUCTS = 5;

const STATUS_ROWS: { status: OrderStatus; label: string }[] = [
  { status: "pending", label: "Chờ xác nhận" },
  { status: "processing", label: "Chờ lấy hàng" },
  { status: "shipping", label: "Chờ giao hàng" },
  { status: "completed", label: "Đã giao" },
  { status: "cancelled", label: "Đã hủy" },
];

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat("vi-VN").format(price)} ₫`;

const formatCompact = (value: number) =>
  new Intl.NumberFormat("vi-VN", { notation: "compact", maximumFractionDigits: 1 }).format(value);

const toDayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

interface TopProduct {
  name: string;
  quantity: number;
  revenue: number;
}

function buildOrderStats(orders: ShopOrder[], today: Date) {
  const countByStatus: Record<OrderStatus, number> = {
    pending: 0,
    processing: 0,
    shipping: 0,
    completed: 0,
    cancelled: 0,
  };
  const revenueByDay = new Map<string, number>();
  const productMap = new Map<string, TopProduct>();
  let deliveredRevenue = 0;
  let processingRevenue = 0;

  for (const order of orders) {
    if (order.status in countByStatus) countByStatus[order.status] += 1;
    if (order.status === "cancelled") continue;

    if (order.status === "completed") deliveredRevenue += order.total;
    else processingRevenue += order.total;

    const createdAt = new Date(order.createdAt);
    if (!Number.isNaN(createdAt.getTime())) {
      const key = toDayKey(createdAt);
      revenueByDay.set(key, (revenueByDay.get(key) ?? 0) + order.total);
    }

    for (const item of order.items ?? []) {
      const key = item.productId || item.name;
      const current = productMap.get(key) ?? { name: item.name, quantity: 0, revenue: 0 };
      current.quantity += item.quantity;
      current.revenue += item.unitPrice * item.quantity;
      productMap.set(key, current);
    }
  }

  const days = Array.from({ length: CHART_DAYS }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (CHART_DAYS - 1 - index));
    const key = toDayKey(date);
    return {
      key,
      label: `${date.getDate()}/${date.getMonth() + 1}`,
      revenue: revenueByDay.get(key) ?? 0,
    };
  });

  const topProducts = [...productMap.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, TOP_PRODUCTS);

  return { countByStatus, deliveredRevenue, processingRevenue, days, topProducts };
}

export default function AdminStatsPage() {
  const [today] = useState(() => new Date());
  const [orders, setOrders] = useState<ShopOrder[]>(orderService.getAll);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const syncOrders = () => setOrders(orderService.getAll());
    window.addEventListener("storage", syncOrders);
    window.addEventListener(ORDER_UPDATED_EVENT, syncOrders);
    return () => {
      window.removeEventListener("storage", syncOrders);
      window.removeEventListener(ORDER_UPDATED_EVENT, syncOrders);
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadProducts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await ProductService.getAll();
        if (isActive) setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (isActive) setError(getErrorMessage(err, "Không tải được dữ liệu sản phẩm"));
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void loadProducts();

    return () => {
      isActive = false;
    };
  }, [reloadKey]);

  const stats = useMemo(() => buildOrderStats(orders, today), [orders, today]);

  const lowStockProducts = useMemo(
    () =>
      products
        .filter((product) => typeof product.stock === "number" && product.stock <= LOW_STOCK_LIMIT)
        .sort((a, b) => a.stock - b.stock),
    [products],
  );

  const maxDayRevenue = Math.max(...stats.days.map((day) => day.revenue), 1);
  const totalOrders = orders.length;

  const kpis = [
    { label: "Doanh thu đã giao", value: formatPrice(stats.deliveredRevenue), icon: "bi-cash-coin" },
    { label: "Doanh thu đang xử lý", value: formatPrice(stats.processingRevenue), icon: "bi-hourglass-split" },
    { label: "Tổng đơn hàng", value: String(totalOrders), icon: "bi-receipt" },
    { label: "Đơn chờ xác nhận", value: String(stats.countByStatus.pending), icon: "bi-bell" },
    { label: "Tổng sản phẩm", value: isLoading || error ? "—" : String(products.length), icon: "bi-box-seam" },
    { label: "Sắp hết hàng", value: isLoading || error ? "—" : String(lowStockProducts.length), icon: "bi-exclamation-triangle" },
  ];

  return (
    <section className="admin-stats">
      <h1 className="admin-stats__title">Thống kê</h1>

      <div className="admin-stats__kpis">
        {kpis.map((kpi) => (
          <div className="admin-stats__kpi" key={kpi.label}>
            <i className={`bi ${kpi.icon}`} />
            <div>
              <span className="admin-stats__kpi-label">{kpi.label}</span>
              <strong className="admin-stats__kpi-value">{kpi.value}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-stats__grid">
        <div className="admin-stats__card admin-stats__card--wide">
          <h2>Doanh thu {CHART_DAYS} ngày gần nhất</h2>
          <p className="admin-stats__note">Tính theo ngày đặt, không gồm đơn đã hủy.</p>
          <div className="admin-stats__chart" role="img" aria-label="Biểu đồ doanh thu theo ngày">
            {stats.days.map((day) => (
              <div className="admin-stats__bar-col" key={day.key} title={formatPrice(day.revenue)}>
                <span className="admin-stats__bar-value">{day.revenue ? formatCompact(day.revenue) : ""}</span>
                <div className="admin-stats__bar-track">
                  <div
                    className="admin-stats__bar"
                    style={{ height: `${(day.revenue / maxDayRevenue) * 100}%` }}
                  />
                </div>
                <span className="admin-stats__bar-label">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-stats__card">
          <h2>Đơn hàng theo trạng thái</h2>
          <ul className="admin-stats__status-list">
            {STATUS_ROWS.map((row) => {
              const count = stats.countByStatus[row.status];
              const percent = totalOrders ? (count / totalOrders) * 100 : 0;
              return (
                <li key={row.status}>
                  <div className="admin-stats__status-head">
                    <span>{row.label}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="admin-stats__progress">
                    <div
                      className={`admin-stats__progress-fill admin-stats__progress-fill--${row.status}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="admin-stats__card">
          <h2>Sản phẩm bán chạy</h2>
          {stats.topProducts.length === 0 ? (
            <p className="admin-stats__empty">Chưa có dữ liệu bán hàng.</p>
          ) : (
            <ol className="admin-stats__list">
              {stats.topProducts.map((product) => (
                <li key={product.name}>
                  <span className="admin-stats__list-name">{product.name}</span>
                  <span className="admin-stats__list-meta">
                    {product.quantity} cái · {formatPrice(product.revenue)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="admin-stats__card">
          <h2>Sắp hết hàng (tồn ≤ {LOW_STOCK_LIMIT})</h2>
          {isLoading && <Loading compact />}
          {!isLoading && error && (
            <ErrorMessage message={error} onRetry={() => setReloadKey((key) => key + 1)} />
          )}
          {!isLoading && !error && lowStockProducts.length === 0 && (
            <p className="admin-stats__empty">Không có sản phẩm nào sắp hết hàng.</p>
          )}
          {!isLoading && !error && lowStockProducts.length > 0 && (
            <ul className="admin-stats__list">
              {lowStockProducts.slice(0, 8).map((product) => (
                <li key={product.id}>
                  <span className="admin-stats__list-name">{product.name}</span>
                  <span
                    className={`admin-stats__badge${product.stock === 0 ? " admin-stats__badge--out" : ""}`}
                  >
                    {product.stock === 0 ? "Hết hàng" : `Còn ${product.stock}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
