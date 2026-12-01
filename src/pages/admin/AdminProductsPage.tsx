import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { isAxiosError } from "axios";
import { useOutletContext, useSearchParams } from "react-router-dom";
import ProductVideo from "../../components/ProductVideo";
import type { AdminOutletContext } from "../../layouts/AdminLayout";
import type { Product } from "../../types";
import { ProductService } from "../../services/productService";
import { isImageHostingConfigured, isDataImage } from "../../services/imageHostingService";
import { imageFileToDataUrl } from "../../utils/imageUpload";
import { normalizeSearch } from "../../utils/normalizeSearch";

type ProductFilter =
  | "all"
  | "pending"
  | "visible"
  | "low-stock"
  | "hidden"
  | "out-of-stock";

const PRODUCT_IMAGES_ENABLED = true;
const PRODUCT_VIDEO_ENABLED = true;

interface ProductFormValues {
  name: string;
  image: string;
  additionalImages: string[];
  video: string;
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
  additionalImages: [],
  video: "",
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
  additionalImages: (product.additionalImages ?? []).slice(0, 8),
  video: product.video ?? "",
  category: product.category,
  price: String(product.price),
  discountedPrice: product.discountedPrice == null ? "" : String(product.discountedPrice),
  stock: String(product.stock),
  description: product.description,
});

export default function AdminProductsPage() {
  const { searchTerm } = useOutletContext<AdminOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState<ProductFilter>(() =>
    searchParams.get("filter") === "pending" ? "pending" : "all",
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormValues>(emptyForm);
  const [savingProductId, setSavingProductId] = useState<string | null>(null);
  const [migratingImages, setMigratingImages] = useState(false);
  const [migrationMessage, setMigrationMessage] = useState("");
  const isSaving = Boolean(editingProduct && savingProductId === editingProduct.id);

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

  const normalizedSearch = normalizeSearch(searchTerm.trim());
  const visibleProducts = products.filter((product) => {
    const matchesFilter = (() => {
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
    })();
    const searchableText = normalizeSearch(
      `${product.id} ${product.name} ${product.category}`,
    );
    const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch);

    return matchesFilter && matchesSearch;
  });

  const persistProduct = async (product: Product): Promise<Product | null> => {
    setSavingProductId(product.id);
    setError("");

    try {
      const currentProduct = products.find((item) => item.id === product.id);
      if (!currentProduct) return null;

      const updates: Partial<Product> = {};
      if (product.name !== currentProduct.name) updates.name = product.name;
      if (product.image !== currentProduct.image) updates.image = product.image;
      if (JSON.stringify(product.additionalImages) !== JSON.stringify(currentProduct.additionalImages)) {
        updates.additionalImages = product.additionalImages;
      }
      if (product.video !== currentProduct.video) updates.video = product.video;
      if (product.category !== currentProduct.category) updates.category = product.category;
      if (product.price !== currentProduct.price) updates.price = product.price;
      if (product.discountedPrice !== currentProduct.discountedPrice) {
        updates.discountedPrice = product.discountedPrice ?? null;
      }
      if (product.stock !== currentProduct.stock) updates.stock = product.stock;
      if (product.description !== currentProduct.description) updates.description = product.description;
      if (product.status !== currentProduct.status) updates.status = product.status;

      if (Object.keys(updates).length === 0) return currentProduct;

      let response: Product;
      try {
        response = await ProductService.update(product.id, updates);
      } catch (updateError) {
        if (updates.additionalImages?.length !== 0) throw updateError;
        response = await ProductService.replace(product);
      }

      const savedProduct = { ...currentProduct, ...response, ...updates };
      setProducts((current) =>
        current.map((item) => item.id === savedProduct.id ? savedProduct : item),
      );
      setEditingProduct((current) =>
        current?.id === savedProduct.id ? savedProduct : current,
      );
      return savedProduct;
    } catch (updateError) {
      if (isAxiosError(updateError)) {
        const status = updateError.response?.status;
        const responseData = updateError.response?.data as
          | { message?: string; error?: string }
          | string
          | undefined;
        const responseMessage = typeof responseData === "string"
          ? responseData.slice(0, 160)
          : responseData?.message || responseData?.error;

        if (status === 413) {
          setError("Ảnh phụ vượt giới hạn lưu trữ của API. Hãy thêm ít ảnh hơn.");
        } else if (status) {
          setError(`API từ chối cập nhật (${status})${responseMessage ? `: ${responseMessage}` : "."}`);
        } else if (updateError.code === "ECONNABORTED") {
          setError("API phản hồi quá lâu khi lưu ảnh. Vui lòng thử lại.");
        } else {
          setError("Không kết nối được API. Hãy kiểm tra mạng hoặc địa chỉ API.");
        }
      } else {
        setError(
          updateError instanceof Error
            ? updateError.message
            : "Không thể cập nhật sản phẩm. Vui lòng thử lại.",
        );
      }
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
      additionalImages: form.additionalImages
        .map((image) => image.trim())
        .filter(Boolean)
        .slice(0, 8),
      video: form.video.trim(),
      category: form.category.trim(),
      price,
      discountedPrice,
      stock,
      description: form.description.trim(),
    });

    if (savedProduct) setEditingProduct(null);
  };

  const handleDeleteProduct = async () => {
    if (!editingProduct || isSaving) return;

    const productId = editingProduct.id;
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa sản phẩm "${editingProduct.name}" không? Hành động này không thể hoàn tác.`,
    );
    if (!confirmed) return;

    setSavingProductId(productId);
    setError("");

    try {
      await ProductService.remove(productId);
      setProducts((current) =>
        current.filter((product) => product.id !== productId),
      );
      setEditingProduct(null);
    } catch (deleteError) {
      if (isAxiosError(deleteError) && deleteError.response?.status) {
        setError(`API từ chối xóa sản phẩm (${deleteError.response.status}). Vui lòng thử lại.`);
      } else {
        setError("Không thể xóa sản phẩm. Hãy kiểm tra kết nối API rồi thử lại.");
      }
    } finally {
      setSavingProductId(null);
    }
  };

  const handleStatusAction = (product: Product) => {
    const currentStatus = getProductStatus(product);
    const nextStatus = currentStatus === "pending"
      ? "visible"
      : currentStatus === "hidden"
        ? "visible"
        : "hidden";

    setSavingProductId(product.id);
    setError("");

    void ProductService.updateStatus(product, nextStatus)
      .then(({ product: updatedProduct, localOnly }) => {
        setProducts((current) =>
          current.map((item) => item.id === updatedProduct.id ? updatedProduct : item),
        );
        setEditingProduct((current) =>
          current?.id === updatedProduct.id ? updatedProduct : current,
        );
        if (localOnly) {
          setError("API chưa lưu được trạng thái; thay đổi hiện chỉ lưu trên trình duyệt này.");
        }
      })
      .finally(() => setSavingProductId(null));
  };

  const hasLegacyImages = products.some((product) =>
    isDataImage(product.image) || product.additionalImages?.some(isDataImage),
  );

  const migrateLegacyImages = async () => {
    if (!isImageHostingConfigured()) {
      setError("Hãy thêm VITE_IMGBB_API_KEY vào .env.local trước.");
      return;
    }

    const legacyProducts = products.filter((product) =>
      isDataImage(product.image) || product.additionalImages?.some(isDataImage),
    );
    if (legacyProducts.length === 0) return;

    const confirmed = window.confirm(
      `Chuyển ảnh Base64 của ${legacyProducts.length} sản phẩm lên ImgBB? Ảnh được giữ nguyên, API sẽ lưu URL gọn hơn.`,
    );
    if (!confirmed) return;

    setMigratingImages(true);
    setMigrationMessage("");
    setError("");
    let migratedCount = 0;

    try {
      for (const product of legacyProducts) {
        const updates: Partial<Product> = {};
        if (isDataImage(product.image)) updates.image = product.image;
        if (product.additionalImages?.some(isDataImage)) {
          updates.additionalImages = product.additionalImages;
        }

        const response = await ProductService.update(product.id, updates);
        const migratedProduct = { ...product, ...response };
        setProducts((current) =>
          current.map((item) => item.id === product.id ? migratedProduct : item),
        );
        migratedCount += 1;
      }

      setMigrationMessage(`Đã chuyển ảnh của ${migratedCount} sản phẩm lên ImgBB.`);
    } catch (migrationError) {
      setError(
        migrationError instanceof Error
          ? `Đã chuyển ${migratedCount} sản phẩm. ${migrationError.message}`
          : `Đã chuyển ${migratedCount} sản phẩm nhưng còn ảnh chưa chuyển được.`,
      );
    } finally {
      setMigratingImages(false);
    }
  };

  const updateFormField = (
    field: Exclude<keyof ProductFormValues, "additionalImages">,
    value: string,
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleAdditionalImageSelect = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;

    const availableSlots = 8 - form.additionalImages.length;
    if (availableSlots <= 0) {
      setError("Chỉ có thể thêm tối đa 8 ảnh phụ.");
      return;
    }

    const selectedFiles = files.slice(0, availableSlots);
    if (files.length > availableSlots) {
      setError(`Chỉ thêm được ${availableSlots} ảnh nữa. Tối đa là 8 ảnh phụ.`);
    } else {
      setError("");
    }

    try {
      const images = await Promise.all(
        selectedFiles.map((file) =>
          imageFileToDataUrl(file, { maxDimension: 1400, quality: 0.85 }),
        ),
      );
      setForm((current) => ({
        ...current,
        additionalImages: [...current.additionalImages, ...images].slice(0, 8),
      }));
    } catch {
      setError("Không thể tải ảnh. Vui lòng chọn lại ảnh khác.");
    }
  };

  const handleMainImageSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setError("");
    try {
      const image = await imageFileToDataUrl(file, { maxDimension: 480, quality: 0.5 });
      updateFormField("image", image);
    } catch {
      setError("Không thể tải ảnh. Vui lòng chọn ảnh hợp lệ, tối đa 15 MB.");
    }
  };

  const removeAdditionalImage = (index: number) => {
    setForm((current) => ({
      ...current,
      additionalImages: current.additionalImages.filter((_, imageIndex) => imageIndex !== index),
    }));
  };

  const closeEditor = () => {
    if (!isSaving) setEditingProduct(null);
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
            onClick={() => {
              setActiveFilter(tab.id);
              if (searchParams.has("filter")) {
                setSearchParams({}, { replace: true });
              }
            }}
          >
            {tab.label}
          </button>
        ))}
        {PRODUCT_IMAGES_ENABLED && hasLegacyImages && (
          <button
            type="button"
            className="admin-migrate-images"
            disabled={migratingImages}
            onClick={migrateLegacyImages}
          >
            <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
            {migratingImages ? "Đang chuyển ảnh..." : "Chuyển ảnh cũ lên ImgBB"}
          </button>
        )}
      </div>

      {error && products.length > 0 && <p className="admin-product-error" role="alert">{error}</p>}
      {migrationMessage && <p className="admin-product-success" role="status">{migrationMessage}</p>}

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
                  {error || (normalizedSearch
                    ? "Không tìm thấy sản phẩm phù hợp."
                    : "Chưa có sản phẩm trong mục này.")}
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
          className="admin-modal-backdrop admin-edit-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEditor();
          }}
        >
          <section
            className="admin-product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-product-modal-title"
          >
            <header className="admin-edit-header">
              <div>
                <h2 id="admin-product-modal-title">Chỉnh sửa sản phẩm</h2>
              </div>

              <button
                type="button"
                aria-label="Đóng"
                disabled={isSaving}
                onClick={closeEditor}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </header>

            <form className="admin-edit-form" onSubmit={handleSaveProduct}>
              <div className="admin-edit-body">
                  <div className={`admin-edit-layout${PRODUCT_IMAGES_ENABLED ? "" : " admin-edit-layout-no-media"}`}>
                    {PRODUCT_IMAGES_ENABLED && (
                  <div className="admin-edit-image">
                    <h3>Hình ảnh sản phẩm</h3>

                    <div className="admin-image-preview">
                      <div className="admin-image-placeholder">
                        <i className="bi bi-image" aria-hidden="true" />
                        <span>Chưa có ảnh</span>
                      </div>

                      {form.image.trim() && (
                        <img
                          key={form.image}
                          src={form.image}
                          alt={form.name || "Ảnh sản phẩm"}
                          onError={(event) => {
                            event.currentTarget.hidden = true;
                          }}
                        />
                      )}
                    </div>

                    {!form.image.startsWith("data:image/") && (
                      <label className="admin-edit-field">
                        <span>Đường dẫn ảnh</span>
                        <input
                          type="text"
                          value={form.image}
                          placeholder="/images/..."
                          onChange={(event) =>
                            updateFormField("image", event.target.value)
                          }
                        />
                      </label>
                    )}
                    <label className="admin-add-media-button">
                      <i className="bi bi-image" aria-hidden="true" />
                      {form.image.startsWith("data:image/") ? "Thay ảnh chính" : "Tải ảnh chính lên"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleMainImageSelect}
                      />
                    </label>
                    </div>
                    )}

                  <div className="admin-edit-information">
                    <h3>Thông tin cơ bản</h3>

                    <div className="admin-edit-fields">
                      <label className="admin-edit-field admin-field-full">
                        <span>Tên sản phẩm</span>
                        <input
                          value={form.name}
                          onChange={(event) =>
                            updateFormField("name", event.target.value)
                          }
                          required
                        />
                      </label>

                      <label className="admin-edit-field">
                        <span>Danh mục</span>
                        <input
                          value={form.category}
                          onChange={(event) =>
                            updateFormField("category", event.target.value)
                          }
                          required
                        />
                      </label>

                      <label className="admin-edit-field">
                        <span>Số lượng tồn kho</span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={form.stock}
                          onChange={(event) =>
                            updateFormField("stock", event.target.value)
                          }
                          required
                        />
                      </label>
                    </div>

                    <div className="admin-edit-pricing">
                      <h3>Giá bán</h3>

                      <div className="admin-edit-fields">
                        <label className="admin-edit-field">
                          <span>Giá ban đầu</span>
                          <div className="admin-price-input">
                            <input
                              type="number"
                              min="0"
                              value={form.price}
                              onChange={(event) =>
                                updateFormField("price", event.target.value)
                              }
                              required
                            />
                            <span>₫</span>
                          </div>
                        </label>

                        <label className="admin-edit-field">
                          <span>Giá khuyến mãi</span>
                          <div className="admin-price-input">
                            <input
                              type="number"
                              min="0"
                              value={form.discountedPrice}
                              placeholder="Không giảm"
                              onChange={(event) =>
                                updateFormField(
                                  "discountedPrice",
                                  event.target.value,
                                )
                              }
                            />
                            <span>₫</span>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {(PRODUCT_IMAGES_ENABLED || PRODUCT_VIDEO_ENABLED) && (
                <div className="admin-edit-extra-media">
                  {PRODUCT_IMAGES_ENABLED && (
                  <section className="admin-edit-extra-images">
                    <div className="admin-edit-media-heading">
                      <h3>Ảnh phụ</h3>
                      <span>{form.additionalImages.length}/8</span>
                    </div>
                    <p className="admin-media-hint">
                      Ảnh được tự nén để lưu được lên API, tối đa 15 MB mỗi ảnh.
                    </p>

                    <div className="admin-extra-image-list">
                      {form.additionalImages.map((image, index) => (
                        <div className="admin-extra-image-card" key={`${index}-${image.slice(0, 24)}`}>
                          <img src={image} alt={`Ảnh phụ ${index + 1}`} />
                          <span>Ảnh {index + 1}</span>
                          <button
                            type="button"
                            aria-label={`Xóa ảnh phụ ${index + 1}`}
                            onClick={() => removeAdditionalImage(index)}
                          >
                            <i className="bi bi-trash3" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {form.additionalImages.length < 8 && (
                      <label className="admin-add-media-button">
                        <i className="bi bi-plus" aria-hidden="true" />
                        Chọn ảnh từ thiết bị
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleAdditionalImageSelect}
                        />
                      </label>
                    )}
                  </section>
                  )}

                  {PRODUCT_VIDEO_ENABLED && (
                  <section className="admin-edit-extra-video">
                    <h3>Video sản phẩm</h3>
                    <label className="admin-edit-field">
                      <span>Link YouTube hoặc URL video (tối đa 1 video)</span>
                      <input
                        type="text"
                        value={form.video}
                        placeholder="Link YouTube hoặc URL video .mp4"
                        onChange={(event) => updateFormField("video", event.target.value)}
                      />
                    </label>
                    {form.video.trim() && (
                      <ProductVideo src={form.video.trim()} />
                    )}
                  </section>
                  )}
                </div>
                )}

                <div className="admin-edit-description">
                  <h3>Mô tả sản phẩm</h3>
                  <textarea
                    aria-label="Mô tả sản phẩm"
                    rows={6}
                    value={form.description}
                    placeholder="Nhập mô tả sản phẩm..."
                    onChange={(event) =>
                      updateFormField("description", event.target.value)
                    }
                  />
                  <span className="admin-description-count">
                    {form.description.length} ký tự
                  </span>
                </div>

                {error && (
                  <p className="admin-product-error" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <footer className="admin-product-form-actions">
                <button
                  type="button"
                  className="admin-product-delete"
                  disabled={isSaving}
                  onClick={handleDeleteProduct}
                >
                  <i className="bi bi-trash3" aria-hidden="true" />
                  {isSaving ? "Đang xử lý..." : "Xóa sản phẩm"}
                </button>

                <button
                  type="button"
                  className="admin-detail-button"
                  disabled={isSaving}
                  onClick={closeEditor}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="admin-product-save"
                  disabled={isSaving}
                >
                  {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
