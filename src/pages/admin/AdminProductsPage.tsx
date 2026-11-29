import { useEffect, useState } from "react";
import type { Product } from "../../types";
import { ProductService } from "../../services/productService";
import { getStatus } from "../../utils/productStatus";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import { getErrorMessage } from "../../utils/errors";

type ProductFilter =
  | "all"
  | "pending"
  | "visible"
  | "low-stock"
  | "hidden"
  | "out-of-stock";

const productTabs: { id: ProductFilter; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "pending", label: "Duyệt sản phẩm" },
  { id: "visible", label: "Hiển thị" },
  { id: "low-stock", label: "Sản phẩm sắp hết" },
  { id: "hidden", label: "Đã ẩn" },
  { id: "out-of-stock", label: "Hết hàng" },
];

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat("vi-VN").format(price)}đ`;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState<ProductFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  
  const handleRetry = () => {
    setError("");
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  useEffect(() => {
    let isMounted = true;

    ProductService.getAll()
      .then((data) => {
        if (isMounted) setProducts(data);
      })
      .catch((requestError) => {
        console.error(requestError);
        if (isMounted) setError(getErrorMessage(requestError, "Không tải được danh sách sản phẩm."));
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const visibleProducts = products.filter((product) => {
    switch (activeFilter) {
      case "pending":
        return getStatus(product) === "pending";
      case "visible":
        return getStatus(product) === "visible";
      case "low-stock":
        return product.stock > 0 && product.stock <= 5;
      case "hidden":
        return getStatus(product) === "hidden";
      case "out-of-stock":
        return product.stock <= 0;
      default:
        return true;
    }
  });

  return (
    <section className="admin-products">
      <div className="admin-product-tabs" role="tablist" aria-label="Lọc sản phẩm">
        {productTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeFilter === tab.id}
            data-sound-hover="true"
            data-sound-click="true"
            className={activeFilter === tab.id ? "active" : ""}
            onClick={() => setActiveFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="admin-table-wrap admin-product-table-wrap">
        <table className="admin-product-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Danh mục</th>
              <th>Số lượng</th>
              <th>Trạng thái</th>
              <th>Giá ban đầu</th>
              <th>Giá được giảm</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {visibleProducts.map((product) => {
              const status = getStatus(product);
              const statusLabel = status === "pending"
                ? "Chờ duyệt"
                : status === "hidden"
                  ? "Đã ẩn"
                  : product.stock <= 0
                    ? "Hết hàng"
                    : product.stock <= 5
                      ? "Sắp hết"
                      : "Đang hiển thị";

              return (
                <tr key={product.id}>
                  <td className="admin-product-cell">
                    {product.image && <img src={product.image} alt="" />}
                    <span>{product.name}</span>
                  </td>
                  <td>{product.category}</td>
                  <td>{product.stock}</td>
                  <td><span className={`admin-product-status status-${status}`}>{statusLabel}</span></td>
                  <td>{formatPrice(product.price)}</td>
                  <td>{product.discountedPrice ? formatPrice(product.discountedPrice) : "—"}</td>
                  <td>—</td>
                </tr>
              );
            })}

            {loading && (
              <tr>
                <td colSpan={7} className="p-0">
                  <Loading message="Đang tải sản phẩm..." />
                </td>
              </tr>
            )}

            {!loading && error && (
              <tr>
                <td colSpan={7} className="p-3">
                  <ErrorMessage message={error} onRetry={handleRetry} retryLabel="Thử lại" />
                </td>
              </tr>
            )}

            {!loading && !error && visibleProducts.length === 0 && (
              <tr>
                <td className="admin-empty" colSpan={7}>
                  Chưa có sản phẩm trong mục này.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
