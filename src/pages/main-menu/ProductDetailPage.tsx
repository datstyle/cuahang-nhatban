import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useOutletContext, useParams } from "react-router-dom";
import CheckoutModal from "../../components/CheckoutModal";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import type { Lang, Product } from "../../types";
import { ProductService } from "../../services/productService";
import { cartService } from "../../services/cartService";
import { getCategoryLabel, getProductDisplay } from "../../utils/localize";
import "../../css/ProductDetail.css";

type ShippingMethod = "standard" | "express";
type ProductMedia = { type: "image" | "video"; src: string };
type ProductDetailKey =
  | "category"
  | "warehouse"
  | "brand"
  | "versionType"
  | "origin"
  | "language"
  | "coverType"
  | "publisher"
  | "publicationYear"
  | "shipsFrom";

const PRODUCT_DETAIL_COPY: Record<
  Lang,
  { heading: string; labels: Record<ProductDetailKey, string> }
> = {
  vi: {
    heading: "CHI TIẾT SẢN PHẨM",
    labels: {
      category: "Danh mục",
      warehouse: "Kho",
      brand: "Thương hiệu",
      versionType: "Loại phiên bản",
      origin: "Nhập khẩu / trong nước",
      language: "Ngôn ngữ",
      coverType: "Loại bìa",
      publisher: "Nhà phát hành",
      publicationYear: "Năm xuất bản",
      shipsFrom: "Gửi từ",
    },
  },
  en: {
    heading: "PRODUCT DETAILS",
    labels: {
      category: "Category",
      warehouse: "Warehouse",
      brand: "Brand",
      versionType: "Edition type",
      origin: "Imported / domestic",
      language: "Language",
      coverType: "Cover type",
      publisher: "Publisher",
      publicationYear: "Publication year",
      shipsFrom: "Ships from",
    },
  },
  ja: {
    heading: "商品詳細",
    labels: {
      category: "カテゴリー",
      warehouse: "在庫数",
      brand: "ブランド",
      versionType: "版の種類",
      origin: "輸入品 / 国内品",
      language: "言語",
      coverType: "表紙の種類",
      publisher: "出版社",
      publicationYear: "出版年",
      shipsFrom: "発送元",
    },
  },
};

const DETAIL_VALUE_TRANSLATIONS: Record<string, Partial<Record<Lang, string>>> = {
  "Phiên bản thông thường": { en: "Standard edition", ja: "通常版" },
  "Ngoài nước": { en: "Imported", ja: "輸入品" },
  "Trong nước": { en: "Domestic", ja: "国内品" },
  "Tiếng Nhật": { en: "Japanese", ja: "日本語" },
  "Tiếng Việt": { en: "Vietnamese", ja: "ベトナム語" },
  "Bìa mềm": { en: "Paperback", ja: "ソフトカバー" },
  "Bìa cứng": { en: "Hardcover", ja: "ハードカバー" },
  "Nhật Bản": { en: "Japan", ja: "日本" },
  "Thành phố Hà Nội": { en: "Hanoi", ja: "ハノイ" },
  "Thành phố Hồ Chí Minh": { en: "Ho Chi Minh City", ja: "ホーチミン市" },
};

function getLocalizedDetailValue(
  value: string | number | undefined,
  language: Lang,
  valueEn?: string,
  valueJa?: string,
): string | number | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value === "number" || language === "vi") return value;
  if (language === "en" && valueEn) return valueEn;
  if (language === "ja" && valueJa) return valueJa;
  return DETAIL_VALUE_TRANSLATIONS[value]?.[language] ?? value;
}

const SHIPPING_METHODS: { id: ShippingMethod; label: string; estimate: string; fee: number }[] = [
  { id: "standard", label: "Tiết kiệm", estimate: "3–5 ngày", fee: 25000 },
  { id: "express", label: "Nhanh", estimate: "1–2 ngày", fee: 40000 },
];

const formatVnd = (amount: number) => `${amount.toLocaleString("vi-VN")} ₫`;

export default function ProductDetailPage() {
  const { language, categories } = useOutletContext<StorefrontContext>();
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard");
  const [notice, setNotice] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    const loadProduct = async () => {
      if (!id) {
        setError("Không tìm thấy mã sản phẩm.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");
      setProduct(null);
      setQuantity(1);
      setActiveMediaIndex(0);
      setNotice("");

      try {
        const data = await ProductService.getById(id);
        if (!isActive) return;

        if (data.status === "pending" || data.status === "hidden") {
          setError("Sản phẩm này chưa được hiển thị trên cửa hàng.");
        } else {
          setProduct(data);
        }
      } catch (requestError) {
        if (!isActive) return;

        setError(
          isAxiosError(requestError) && requestError.response?.status === 404
            ? "Không tìm thấy sản phẩm này."
            : "Không tải được thông tin sản phẩm. Vui lòng thử lại.",
        );
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void loadProduct();

    return () => {
      isActive = false;
    };
  }, [id, reloadKey]);

  const display = product && getProductDisplay(product, language);
  const videoSource = product?.video?.trim() ?? "";
  const mediaItems: ProductMedia[] = product
    ? [
        ...[product.image, ...(product.additionalImages ?? [])]
          .filter((src): src is string => Boolean(src?.trim()))
          .map((src) => ({ type: "image" as const, src })),
        ...(videoSource
          ? [{ type: "video" as const, src: videoSource }]
          : []),
      ]
    : [];
  const activeMedia = mediaItems[activeMediaIndex];
  const categoryName = product
    ? getCategoryLabel(product.category, categories, language)
    : "";
  const shopName = categoryName ? `${categoryName} Shop` : "Japan Shop";
  const details: { key: ProductDetailKey; value: string | number | undefined }[] = product
    ? [
        { key: "category", value: getLocalizedDetailValue(categoryName, language) },
        { key: "warehouse", value: getLocalizedDetailValue(product.warehouse, language) },
        {
          key: "brand",
          value: getLocalizedDetailValue(product.brand, language, product.brandEn, product.brandJa),
        },
        {
          key: "versionType",
          value: getLocalizedDetailValue(
            product.versionType,
            language,
            product.versionTypeEn,
            product.versionTypeJa,
          ),
        },
        {
          key: "origin",
          value: getLocalizedDetailValue(product.origin, language, product.originEn, product.originJa),
        },
        {
          key: "language",
          value: getLocalizedDetailValue(product.language, language, product.languageEn, product.languageJa),
        },
        {
          key: "coverType",
          value: getLocalizedDetailValue(product.coverType, language, product.coverTypeEn, product.coverTypeJa),
        },
        { key: "publisher", value: getLocalizedDetailValue(product.publisher, language) },
        { key: "publicationYear", value: getLocalizedDetailValue(product.publicationYear, language) },
        {
          key: "shipsFrom",
          value: getLocalizedDetailValue(product.shipsFrom, language, product.shipsFromEn, product.shipsFromJa),
        },
      ]
    : [];
  const productDetails = details.filter(
    (detail): detail is { key: ProductDetailKey; value: string | number } =>
      detail.value !== undefined,
  );

  const changeQuantity = (nextQuantity: number) => {
    if (!product) return;
    setQuantity(Math.max(1, Math.min(product.stock, nextQuantity)));
    setNotice("");
  };

  const addToCart = () => {
    if (!product || product.stock < 1) return;
    cartService.addItem(product, quantity, shippingMethod);
    setNotice(`Đã thêm ${quantity} sản phẩm vào giỏ hàng.`);
  };

  const buyNow = () => {
    if (!product || product.stock < 1) return;
    cartService.addItem(product, quantity, shippingMethod);
    setCheckoutOpen(true);
  };

  return (
    <main className="product-detail-page">
      <Link to="/products" className="product-detail-back">
        <i className="bi bi-arrow-left" aria-hidden="true" />
        Quay lại
      </Link>

      {isLoading && (
        <div className="product-detail-state" role="status">
          <span className="spinner-border text-danger" aria-hidden="true" />
          <span>Đang tải thông tin sản phẩm...</span>
        </div>
      )}

      {!isLoading && error && (
        <div className="alert alert-danger" role="alert">
          <p className="mb-2">{error}</p>
          {id && (
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Thử lại
            </button>
          )}
        </div>
      )}

      {!isLoading && !error && product && display && (
        <>
          <section className="product-detail-grid">
            <div className="product-media-gallery">
              <div className="product-detail-image-wrap">
                {activeMedia?.type === "video" ? (
                  <video
                    key={activeMedia.src}
                    src={activeMedia.src}
                    className="product-detail-image"
                    controls
                    preload="metadata"
                  />
                ) : activeMedia ? (
                  <img
                    key={activeMedia.src}
                    src={activeMedia.src}
                    alt={display.name}
                    className="product-detail-image"
                  />
                ) : (
                  <div className="product-detail-image-placeholder">
                    <i className="bi bi-image" aria-hidden="true" />
                    <span>Chưa có ảnh sản phẩm</span>
                  </div>
                )}
              </div>

              {mediaItems.length > 1 && (
                <div className="product-detail-thumbnails" aria-label="Ảnh và video sản phẩm">
                  {mediaItems.map((media, index) => (
                    <button
                      key={`${media.type}-${media.src}`}
                      type="button"
                      className={activeMediaIndex === index ? "active" : ""}
                      aria-label={media.type === "video" ? "Xem video sản phẩm" : `Xem ảnh ${index + 1}`}
                      aria-pressed={activeMediaIndex === index}
                      onClick={() => setActiveMediaIndex(index)}
                    >
                      {media.type === "image" ? (
                        <img src={media.src} alt="" />
                      ) : (
                        <i className="bi bi-play-circle" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="product-detail-info">
              <span className="product-detail-category">{categoryName}</span>
              <h1>{display.name}</h1>

              <div className="product-detail-rating-summary">
                <span className="product-review-stars" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <i className="bi bi-star" key={index} />
                  ))}
                </span>
                <span>Chưa có đánh giá</span>
              </div>

              <div className="product-detail-price">{display.price}</div>

              <p className="product-detail-stock">
                Tình trạng: {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : "Hết hàng"}
              </p>

              <div className="product-detail-quantity-row">
                <span>Số lượng</span>
                <div className="product-quantity-control">
                  <button
                    type="button"
                    aria-label="Giảm số lượng"
                    disabled={quantity <= 1 || product.stock < 1}
                    onClick={() => changeQuantity(quantity - 1)}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={product.stock}
                    value={quantity}
                    aria-label="Số lượng sản phẩm"
                    disabled={product.stock < 1}
                    onChange={(event) => changeQuantity(Number(event.target.value) || 1)}
                  />
                  <button
                    type="button"
                    aria-label="Tăng số lượng"
                    disabled={quantity >= product.stock}
                    onClick={() => changeQuantity(quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="product-detail-actions">
                <button
                  type="button"
                  className="product-add-button"
                  disabled={product.stock < 1}
                  onClick={addToCart}
                >
                  <i className="bi bi-cart-plus" aria-hidden="true" />
                  Thêm vào giỏ hàng
                </button>
                <button
                  type="button"
                  className="product-buy-button"
                  disabled={product.stock < 1}
                  onClick={buyNow}
                >
                  Mua ngay
                </button>
              </div>

              {notice && <p className="product-cart-notice" role="status">{notice}</p>}
            </div>

            <aside className="product-detail-side">
              <section className="product-shop-card">
                <div className="product-shop-avatar" aria-hidden="true">
                  {shopName.charAt(0).toLocaleUpperCase("vi")}
                </div>
                <div>
                  <h2>{shopName}</h2>
                  <p>Shop thuộc danh mục {categoryName || "sản phẩm Nhật Bản"}</p>
                </div>
              </section>

              <section className="product-shipping-card">
                <h2>Vận chuyển</h2>
                <p className="product-shipping-origin">
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  Giao hàng đến địa chỉ của bạn
                </p>
                {SHIPPING_METHODS.map((method) => (
                  <label className="product-shipping-option" key={method.id}>
                    <input
                      type="radio"
                      name="shipping-method"
                      value={method.id}
                      checked={shippingMethod === method.id}
                      onChange={() => setShippingMethod(method.id)}
                    />
                    <span className="product-shipping-method">
                      <strong>{method.label}</strong>
                      <small>{method.estimate}</small>
                    </span>
                    <span className="product-shipping-fee">{formatVnd(method.fee)}</span>
                  </label>
                ))}
                <p className="product-shipping-note">
                  Phí vận chuyển là mức tham khảo, có thể thay đổi theo địa chỉ nhận hàng.
                </p>
              </section>
            </aside>
          </section>

          <section className="product-detail-section">
            <div className="product-detail-description-layout">
              <div className="product-description-content">
                <h2>Mô tả sản phẩm</h2>
                <p className="product-description-text">
                  {display.description || "Chưa có mô tả cho sản phẩm này."}
                </p>
              </div>

              <aside className="product-spec-card">
                <h3>{PRODUCT_DETAIL_COPY[language].heading}</h3>
                <dl>
                  {productDetails.map((detail) => (
                    <div className="product-spec-row" key={detail.key}>
                      <dt>{PRODUCT_DETAIL_COPY[language].labels[detail.key]}</dt>
                      <dd>{detail.value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            </div>
          </section>

          <section className="product-detail-section product-reviews">
            <h2>Đánh giá sản phẩm</h2>
            <div className="product-reviews-summary">
              <strong>0.0</strong>
              <span className="product-review-stars" aria-label="Chưa có đánh giá">
                {Array.from({ length: 5 }, (_, index) => (
                  <i className="bi bi-star" key={index} aria-hidden="true" />
                ))}
              </span>
              <span>Chưa có đánh giá</span>
            </div>
            <p className="product-reviews-empty">Sản phẩm chưa có nhận xét nào.</p>
          </section>
        </>
      )}

      {checkoutOpen && product && (
        <CheckoutModal
          productIds={[product.id]}
          onClose={() => setCheckoutOpen(false)}
        />
      )}
    </main>
  );
}
