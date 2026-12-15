import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { categoryService } from "../../services/categoryService";
import { ProductService } from "../../services/productService";
import { translateText } from "../../services/translationService";
import type { Category, Lang } from "../../types";
import { convertVndPrice, formatPriceByLanguage, getCategoryName } from "../../utils/localize";
import { imageFileToDataUrl } from "../../utils/imageUpload";
import "../../css/AdminAddProduct.css";

const PRODUCT_IMAGES_ENABLED = true;
const PRODUCT_VIDEO_ENABLED = true;
const MAX_EXTRA_IMAGES = 8;
type ProductTranslationLanguage = Exclude<Lang, "vi">;
type ProductTranslations = Record<ProductTranslationLanguage, { name: string; description: string }>;
type ProductTranslationState =
  | { status: "waiting" | "translating" }
  | { status: "ready"; translations: ProductTranslations }
  | { status: "error"; message: string };

const emptyTranslations: ProductTranslations = {
  en: { name: "", description: "" },
  ja: { name: "", description: "" },
};

const getCreateErrorMessage = (error: unknown): string => {
  if (!isAxiosError(error)) {
    if (error instanceof Error) return error.message;
    return "Không thể thêm sản phẩm. Vui lòng thử lại.";
  }

  const status = error.response?.status;
  const responseData = error.response?.data as { message?: string; error?: string } | string | undefined;
  const responseMessage = typeof responseData === "string"
    ? responseData.slice(0, 180)
    : responseData?.message || responseData?.error;

  if (status === 413) {
    return "API từ chối dữ liệu sản phẩm (HTTP 413). Kiểm tra giới hạn request của API.";
  }

  if (status) {
    return `API từ chối tạo sản phẩm (${status})${responseMessage ? `: ${responseMessage}` : "."}`;
  }

  if (error.code === "ECONNABORTED") {
    return "API phản hồi quá lâu khi thêm sản phẩm. Vui lòng thử lại.";
  }

  return "Không kết nối được API. Hãy kiểm tra mạng hoặc địa chỉ API.";
};

const previewLanguages: { code: Lang; label: string }[] = [
  { code: "vi", label: "Tiếng Việt" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
];

const previewCopy: Record<Lang, {
  pending: string;
  category: string;
  namePlaceholder: string;
  stock: string;
  shipping: string;
  description: string;
  descriptionPlaceholder: string;
  approvalNote: string;
  imagePlaceholder: string;
}> = {
  vi: {
    pending: "Chờ duyệt",
    category: "Danh mục",
    namePlaceholder: "Tên sản phẩm",
    stock: "Số lượng hàng",
    shipping: "Phí vận chuyển: Tính khi khách đặt hàng",
    description: "Mô tả sản phẩm",
    descriptionPlaceholder: "Mô tả sản phẩm sẽ hiển thị ở đây.",
    approvalNote: "Sản phẩm chỉ hiển thị trên cửa hàng sau khi được duyệt.",
    imagePlaceholder: "Ảnh sản phẩm sẽ hiển thị ở đây",
  },
  en: {
    pending: "Pending review",
    category: "Category",
    namePlaceholder: "Product name",
    stock: "Stock quantity",
    shipping: "Shipping: Calculated at checkout",
    description: "Product description",
    descriptionPlaceholder: "The product description will appear here.",
    approvalNote: "The product will appear in the shop after approval.",
    imagePlaceholder: "The product image will appear here",
  },
  ja: {
    pending: "審査待ち",
    category: "カテゴリー",
    namePlaceholder: "商品名",
    stock: "在庫数",
    shipping: "送料：注文時に計算",
    description: "商品説明",
    descriptionPlaceholder: "商品説明がここに表示されます。",
    approvalNote: "商品は承認後にショップに表示されます。",
    imagePlaceholder: "商品画像がここに表示されます",
  },
};

export default function AdminAddProductPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [activePreviewImage, setActivePreviewImage] = useState(0);
  const [video, setVideo] = useState("");
  const [previewLanguage, setPreviewLanguage] = useState<Lang>("vi");
  const [translation, setTranslation] = useState<ProductTranslationState>({ status: "waiting" });
  const [translationRetry, setTranslationRetry] = useState(0);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingImages, setProcessingImages] = useState(false);
  const [error, setError] = useState("");
  const isProductReady = Boolean(
    categoryId &&
    name.trim() &&
    image &&
    Number(price) > 0 &&
    stock.trim() !== "" &&
    Number.isInteger(Number(stock)) &&
    Number(stock) >= 0,
  );
  const translationStatus = translation.status;
  const translations = translation.status === "ready" ? translation.translations : emptyTranslations;
  const translationError = translation.status === "error" ? translation.message : "";

  useEffect(() => {
    let isMounted = true;

    categoryService.getAll()
      .then((data) => {
        if (isMounted) setCategories(data);
      })
      .catch(() => {
        if (isMounted) setError("Không tải được danh mục sản phẩm.");
      })
      .finally(() => {
        if (isMounted) setLoadingCategories(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const sourceName = name.trim();
    if (!sourceName) return;

    const sourceDescription = description.trim();
    const controller = new AbortController();
    const { signal } = controller;

    const translateProduct = async () => {
      setTranslation({ status: "translating" });
      try {
        const nameEn = await translateText(sourceName, "en", signal);
        const descriptionEn = await translateText(sourceDescription, "en", signal);
        const nameJa = await translateText(sourceName, "ja", signal);
        const descriptionJa = await translateText(sourceDescription, "ja", signal);

        if (signal.aborted) return;

        setTranslation({
          status: "ready",
          translations: {
            en: { name: nameEn, description: descriptionEn },
            ja: { name: nameJa, description: descriptionJa },
          },
        });
      } catch (error) {
        if (signal.aborted) return;
        setTranslation({
          status: "error",
          message: error instanceof Error
            ? error.message
            : "Không dịch được nội dung. Vui lòng thử lại.",
        });
      }
    };

    const timer = window.setTimeout(() => {
      void translateProduct();
    }, 1500);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [name, description, translationRetry]);

      const handleMainImageSelect = async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (!file) return;

      setProcessingImages(true);
      setError("");
      try {
        setImage(await imageFileToDataUrl(file, { maxDimension: 1600, quality: 0.9 }));
        setActivePreviewImage(0);
      } catch {
        setError("Không thể tải ảnh. Hãy chọn ảnh hợp lệ, dung lượng tối đa 15 MB.");
      } finally {
        setProcessingImages(false);
      }
    };

  const handleAdditionalImagesSelect = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;

    const slotsLeft = MAX_EXTRA_IMAGES - additionalImages.length;
    if (slotsLeft <= 0) {
      setError("Sản phẩm chỉ được có tối đa 8 ảnh phụ.");
      return;
    }

    const selectedFiles = files.slice(0, slotsLeft);
    setProcessingImages(true);
    setError(files.length > slotsLeft ? `Chỉ có thể thêm ${slotsLeft} ảnh phụ nữa.` : "");

    try {
      const selectedImages = await Promise.all(
          selectedFiles.map((file) =>
            imageFileToDataUrl(file, { maxDimension: 1400, quality: 0.85 }),
          ),
      );
      setAdditionalImages((current) =>
        [...current, ...selectedImages].slice(0, MAX_EXTRA_IMAGES),
      );
    } catch {
      setError("Không thể tải ảnh. Hãy chọn ảnh hợp lệ, dung lượng tối đa 15 MB.");
    } finally {
      setProcessingImages(false);
    }
  };

  const removeAdditionalImage = (index: number) => {
    setAdditionalImages((current) => current.filter((_, imageIndex) => imageIndex !== index));
    setActivePreviewImage(0);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const category = categories.find((item) => item.id === categoryId);
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!category || !name.trim() || !image) {
      setError("Vui lòng chọn danh mục, nhập tên và thêm ảnh chính cho sản phẩm.");
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Giá sản phẩm phải lớn hơn 0.");
      return;
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError("Số lượng tồn kho phải là số nguyên từ 0 trở lên.");
      return;
    }

    if (translationStatus !== "ready") return;

    setSaving(true);
    setError("");
    const localizedPrices = convertVndPrice(parsedPrice);
    const productData = {
      name: name.trim(),
      nameEn: translations.en.name,
      nameJa: translations.ja.name,
      price: parsedPrice,
      priceUsd: localizedPrices.usd,
      priceJpy: localizedPrices.jpy,
      image,
      additionalImages,
      video: video.trim(),
      category: category.name,
      description: description.trim(),
      descriptionEn: translations.en.description,
      descriptionJa: translations.ja.description,
      stock: parsedStock,
      status: "pending" as const,
    };
    try {
      await ProductService.create(productData);
      navigate("/admin/products?filter=pending", { replace: true });
    } catch (createError) {
      setError(getCreateErrorMessage(createError));
    } finally {
      setSaving(false);
    }
  };

  const selectedCategory = categories.find((item) => item.id === categoryId);
  const previewImages = [image, ...additionalImages].filter(Boolean);
  const previewImage = previewImages[activePreviewImage] ?? image;
  const previewName = previewLanguage === "vi"
    ? name.trim()
    : translations[previewLanguage].name;
  const previewDescription = previewLanguage === "vi"
    ? description.trim()
    : translations[previewLanguage].description;
  const copy = previewCopy[previewLanguage];
  const formattedPrice = formatPriceByLanguage(Number(price) || 0, previewLanguage);

  return (
    <section className="admin-add-product-page">
      <div className="admin-page-heading">
        <h1>Thêm sản phẩm</h1>
        <p>Điền thông tin và xem trước sản phẩm trước khi gửi duyệt.</p>
      </div>

      <div className="admin-add-product-layout">
        <form className="admin-add-product-form" onSubmit={handleSubmit}>
          <label className="admin-add-product-field">
            <span>Danh mục sản phẩm</span>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              disabled={loadingCategories || categories.length === 0}
              required
            >
              <option value="">
                {loadingCategories
                  ? "Đang tải danh mục..."
                  : categories.length === 0
                    ? "Chưa có danh mục"
                    : "-- Chọn danh mục --"}
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>

          <label className="admin-add-product-field">
            <span>Tên sản phẩm</span>
            <input
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setTranslation({ status: "waiting" });
              }}
              placeholder="Nhập tên sản phẩm..."
              required
            />
          </label>

          <div className="admin-add-product-fields-row">
            <label className="admin-add-product-field">
              <span>Giá bán</span>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="Giá sản phẩm"
                required
              />
            </label>

            <label className="admin-add-product-field">
              <span>Số lượng sản phẩm</span>
              <input
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                placeholder="Nhập số lượng"
                required
              />
            </label>
          </div>

          {PRODUCT_IMAGES_ENABLED && (
          <section className="admin-add-product-images">
            <div className="admin-add-product-section-heading">
              <h2>Hình ảnh sản phẩm</h2>
              <span>{image ? "1 ảnh chính" : "Chưa có ảnh chính"} · {additionalImages.length}/8 ảnh phụ</span>
            </div>

            <div className="admin-add-product-image-pickers">
              <label className="admin-image-picker admin-main-image-picker">
                {image ? (
                  <img src={image} alt="Ảnh chính sản phẩm" />
                ) : (
                  <>
                    <i className="bi bi-image" aria-hidden="true" />
                    <span>Chọn ảnh chính</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Chọn ảnh chính sản phẩm"
                  onChange={handleMainImageSelect}
                />
              </label>

              {additionalImages.map((src, index) => (
                <div className="admin-add-extra-image" key={`${index}-${src.slice(0, 24)}`}>
                  <img src={src} alt={`Ảnh phụ ${index + 1}`} />
                  <button
                    type="button"
                    aria-label={`Xóa ảnh phụ ${index + 1}`}
                    onClick={() => removeAdditionalImage(index)}
                  >
                    <i className="bi bi-x" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {additionalImages.length < MAX_EXTRA_IMAGES && (
                <label className="admin-image-picker admin-extra-image-picker">
                  <i className="bi bi-plus-lg" aria-hidden="true" />
                  <span>Thêm ảnh phụ</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    aria-label="Chọn ảnh phụ sản phẩm"
                    onChange={handleAdditionalImagesSelect}
                  />
                </label>
              )}
            </div>
            <p className="admin-add-product-hint">Ảnh sẽ được tự thu nhỏ trước khi tải lên. Mỗi ảnh tối đa 15 MB.</p>
            {PRODUCT_VIDEO_ENABLED && (
            <label className="admin-add-product-field admin-add-product-video-field">
              <span>Video sản phẩm (không bắt buộc)</span>
              <input
                type="text"
                value={video}
                onChange={(event) => setVideo(event.target.value)}
                placeholder="https://.../video.mp4"
              />
            </label>
            )}
          </section>
          )}

          <label className="admin-add-product-field">
            <span>Mô tả sản phẩm</span>
            <textarea
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setTranslation({ status: "waiting" });
              }}
              placeholder="Nhập mô tả sản phẩm..."
              rows={7}
            />
          </label>

          {error && <p className="admin-add-product-error" role="alert">{error}</p>}

          <div className="admin-add-product-actions">
            <button
              type="submit"
              className="admin-add-product-submit"
              disabled={
                saving ||
                processingImages ||
                loadingCategories ||
                categories.length === 0 ||
                (isProductReady && translationStatus !== "ready")
              }
            >
              {saving
                ? "Đang gửi..."
                : processingImages
                  ? "Đang xử lý ảnh..."
                  : isProductReady && translationStatus !== "ready"
                    ? translationStatus === "error"
                      ? "Thử dịch lại ở trên"
                      : "Đang dịch..."
                    : "Gửi duyệt sản phẩm"}
            </button>
          </div>
        </form>

        <aside className="admin-add-product-preview">
          <header>
            <h2>Xem trước</h2>
            <span>{copy.pending}</span>
          </header>

          <div className="admin-add-preview-languages" role="tablist" aria-label="Ngôn ngữ xem trước">
            {previewLanguages.map((language) => (
              <button
                key={language.code}
                type="button"
                role="tab"
                aria-selected={previewLanguage === language.code}
                className={previewLanguage === language.code ? "active" : ""}
                onClick={() => setPreviewLanguage(language.code)}
              >
                {language.label}
              </button>
            ))}
          </div>

          {translationStatus !== "waiting" && (
            <div className={`admin-add-translation-status status-${translationStatus}`} role="status">
              {translationStatus === "ready" ? (
                "Đã dịch tự động sang tiếng Anh và tiếng Nhật."
              ) : translationStatus === "translating" ? (
                "Đang dịch tên và mô tả..."
              ) : (
                <>
                  <span>{translationError}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setTranslation({ status: "waiting" });
                      setTranslationRetry((attempt) => attempt + 1);
                    }}
                  >
                    Thử lại
                  </button>
                </>
              )}
            </div>
          )}

          {PRODUCT_IMAGES_ENABLED && (
          <div className="admin-add-preview-image">
            {previewImage ? (
              <img src={previewImage} alt={name || "Ảnh xem trước sản phẩm"} />
            ) : (
              <div>
                <i className="bi bi-image" aria-hidden="true" />
                <span>{copy.imagePlaceholder}</span>
              </div>
            )}
          </div>
          )}

          {previewImages.length > 1 && (
            <div className="admin-add-preview-thumbnails">
              {previewImages.map((src, index) => (
                <button
                  key={`${index}-${src.slice(0, 24)}`}
                  type="button"
                  className={activePreviewImage === index ? "active" : ""}
                  aria-label={index === 0 ? "Xem ảnh chính" : `Xem ảnh phụ ${index}`}
                  aria-pressed={activePreviewImage === index}
                  onClick={() => setActivePreviewImage(index)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}

          {PRODUCT_VIDEO_ENABLED && video.trim() && (
            <video
              className="admin-add-preview-video"
              controls
              preload="metadata"
              src={video.trim()}
            />
          )}

          <div className="admin-add-preview-content">
            <span className="admin-add-preview-category">
              {selectedCategory
                ? getCategoryName(selectedCategory, previewLanguage)
                : copy.category}
            </span>
            <h3>
              {previewName || (
                previewLanguage === "vi"
                  ? copy.namePlaceholder
                  : translationStatus === "error"
                    ? "Chưa có bản dịch"
                    : "Đang chờ bản dịch"
              )}
            </h3>
            <strong>{formattedPrice}</strong>
            <p>{copy.stock}: {stock || "—"}</p>
            <p>{copy.shipping}</p>
            <div className="admin-add-preview-description">
              <h4>{copy.description}</h4>
              <p>
                {previewDescription || (
                  previewLanguage === "vi"
                    ? copy.descriptionPlaceholder
                    : translationStatus === "error"
                      ? "Chưa có bản dịch mô tả."
                      : "Đang chờ bản dịch mô tả."
                )}
              </p>
            </div>
            <p className="admin-add-preview-note">
              {copy.approvalNote}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
