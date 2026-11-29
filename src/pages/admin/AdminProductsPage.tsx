import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Product } from "../../types";
import { ProductService } from "../../services/productService";

type ProductFilter =
  | "all"
  | "pending"
  | "visible"
  | "low-stock"
  | "hidden"
  | "out-of-stock";

interface ProductFormValues {
  name: string;
  image: string;
  category: string;
  price: string;
  discountedPrice: string;
  stock: string;
  description: string;
}

const productTabs: { id: ProductFilter; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "pending", label: "Duyệt sản phẩm" },
  { id: "visible", label: "Hiển thị" },
  { id: "low-stock", label: "Sản phẩm sắp hết" },
  { id: "hidden", label: "Đã ẩn" },
  { id: "out-of-stock", label: "Hết hàng" },
];

const emptyForm: ProductFormValues = {
  name: "",
  image: "",
  category: "",
  price: "",
  discountedPrice: "",
  stock: "",
  description: "",
};

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat("vi-VN").format(price)}đ`;

const getProductStatus = (product: Product) => product.status ?? "visible";

const getStatusLabel = (product: Product) => {
  const status = getProductStatus(product);
  if (status === "pending") return "Chờ duyệt";
  if (status === "hidden") return "Đã ẩn";
  if (product.stock <= 0) return "Hết hàng";
  if (product.stock <= 5) return "Sắp hết";
  return "Đang hiển thị";
};

const getFormValues = (product: Product): ProductFormValues => ({
  name: product.name,
  image: product.image,
  category: product.category,
  price: String(product.price),
  discountedPrice: product.discountedPrice == null ? "" : String(product.discountedPrice),
  stock: String(product.stock),
  description: product.description,
});

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState<ProductFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormValues>(emptyForm);
  const [savingProductId, setSavingProductId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    ProductService.getAll()
      .then((data) => {
        if (isMounted) setProducts(data);
      })
      .catch(() => {
        if (isMounted) setError("Không tải được danh sách sản phẩm.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const visibleProducts = products.filter((product) => {
    switch (activeFilter) {
      case "pending":
        return product.status === "pending";
      case "visible":
        return getProductStatus(product) === "visible";
      case "low-stock":
        return product.stock > 0 && product.stock <= 5;
      case "hidden":
        return product.status === "hidden";
      case "out-of-stock":
        return product.stock <= 0;
      default:
        return true;
    }
  });

  const persistProduct = async (product: Product): Promise<Product | null> => {
    setSavingProductId(product.id);
    setError("");

    try {
      const savedProduct = await ProductService.update(product);
      setProducts((current) =>
        current.map((item) => item.id === savedProduct.id ? savedProduct : item),
      );
      setEditingProduct((current) =>
        current?.id === savedProduct.id ? savedProduct : current,
      );
      return savedProduct;
    } catch {
      setError("Không thể cập nhật sản phẩm. Vui lòng thử lại.");
      return null;
    } finally {
      setSavingProductId(null);
    }
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setForm(getFormValues(product));
    setError("");
  };

  const handleSaveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingProduct) return;

    const price = Number(form.price);
    const stock = Number(form.stock);
    const discountedPrice = form.discountedPrice.trim()
      ? Number(form.discountedPrice)
      : undefined;

    if (!form.name.trim() || !form.category.trim() || !form.price.trim() || !form.stock.trim()) {
      setError("Vui lòng nhập tên, danh mục, giá và số lượng.");
      return;
    }

    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      setError("Giá và số lượng không hợp lệ.");
      return;
    }

    if (discountedPrice !== undefined && (!Number.isFinite(discountedPrice) || discountedPrice < 0)) {
      setError("Giá khuyến mãi không hợp lệ.");
      return;
    }

    const savedProduct = await persistProduct({
      ...editingProduct,
      name: form.name.trim(),
      image: form.image.trim(),
      category: form.category.trim(),
      price,
      discountedPrice,
      stock,
      description: form.description.trim(),
    });

    if (savedProduct) setEditingProduct(null);
  };

  const handleStatusAction = (product: Product) => {
    const currentStatus = getProductStatus(product);
    const nextStatus = currentStatus === "pending"
      ? "visible"
      : currentStatus === "hidden"
        ? "visible"
        : "hidden";

    void persistProduct({ ...product, status: nextStatus });
  };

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

      {error && products.length > 0 && <p className="admin-product-error" role="alert">{error}</p>}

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
              const status = getProductStatus(product);
              const actionLabel = status === "pending"
                ? "Duyệt"
                : status === "hidden"
                  ? "Hiển thị"
                  : "Ẩn";

              return (
                <tr key={product.id}>
                  <td className="admin-product-cell">
                    {product.image && <img src={product.image} alt="" />}
                    <span>{product.name}</span>
                  </td>
                  <td>{product.category}</td>
                  <td>{product.stock}</td>
                  <td><span className={`admin-product-status status-${status}`}>{getStatusLabel(product)}</span></td>
                  <td>{formatPrice(product.price)}</td>
                  <td>{product.discountedPrice ? formatPrice(product.discountedPrice) : "Không giảm"}</td>
                  <td>
                    <div className="admin-product-actions" role="group" aria-label={`Thao tác với ${product.name}`}>
                      <button
                        type="button"
                        className="admin-product-action admin-product-action-edit"
                        onClick={() => openEditForm(product)}
                      >
                        <i className="bi bi-pencil" aria-hidden="true" />
                        Sửa
                      </button>
                      <button
                        type="button"
                        className={`admin-product-action ${status === "pending" ? "admin-product-action-approve" : "admin-product-action-visibility"}`}
                        disabled={savingProductId === product.id}
                        onClick={() => handleStatusAction(product)}
                      >
                        <i
                          className={`bi ${status === "pending" ? "bi-check-lg" : status === "hidden" ? "bi-eye" : "bi-eye-slash"}`}
                          aria-hidden="true"
                        />
                        {savingProductId === product.id ? "Đang lưu..." : actionLabel}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {!loading && visibleProducts.length === 0 && (
              <tr>
                <td className="admin-empty" colSpan={7}>
                  {error || "Chưa có sản phẩm trong mục này."}
                </td>
              </tr>
            )}

            {loading && (
              <tr>
                <td className="admin-empty" colSpan={7}>Đang tải sản phẩm...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editingProduct && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditingProduct(null);
          }}
        >
          <section
            className="admin-product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-product-modal-title"
          >
            <header>
              <h2 id="admin-product-modal-title">Chỉnh sửa sản phẩm</h2>
              <button type="button" aria-label="Đóng" onClick={() => setEditingProduct(null)}>×</button>
            </header>

            <form onSubmit={handleSaveProduct}>
              <label>
                <span>Tên sản phẩm</span>
                <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
              </label>
              <label>
                <span>Danh mục</span>
                <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required />
              </label>
              <label>
                <span>Ảnh sản phẩm (URL)</span>
                <input type="text" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="https://... hoặc /images/..." />
              </label>
              <label>
                <span>Giá ban đầu</span>
                <input type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
              </label>
              <label>
                <span>Giá khuyến mãi</span>
                <input type="number" min="0" value={form.discountedPrice} onChange={(event) => setForm({ ...form, discountedPrice: event.target.value })} placeholder="Để trống nếu không giảm" />
              </label>
              <label>
                <span>Số lượng tồn kho</span>
                <input type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} required />
              </label>
              <label className="admin-product-description-field">
                <span>Mô tả</span>
                <textarea rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </label>

              {error && <p className="admin-product-error" role="alert">{error}</p>}

              <div className="admin-product-form-actions">
                <button type="button" className="admin-detail-button" onClick={() => setEditingProduct(null)}>
                  Đóng
                </button>
                <button type="submit" className="admin-product-save" disabled={savingProductId === editingProduct.id}>
                  {savingProductId === editingProduct.id ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
