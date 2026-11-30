import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useLocation, useNavigate, useOutletContext, useParams } from "react-router-dom";
import CheckoutModal from "../../components/CheckoutModal";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import type { Lang, Product } from "../../types";
import useAuth from "../../types/useAuth";
import { ProductService } from "../../services/productService";
import { cartService } from "../../services/cartService";
import { getCategoryLabel, getProductDisplay } from "../../utils/localize";
import {reviewService, REVIEW_UPDATED_EVENT} from "../../services/reviewService";
import type { ProductReview } from "../../services/reviewService";
import Loading from "../../components/Loading";
import NotFoundPage from "../NotFoundPage";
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

const PRODUCT_STATUS_COPY: Record<
  Lang,
  {
    conditionLabel: string;
    condition: string;
    availabilityLabel: string;
    inStock: string;
    outOfStock: string;
    taxLabel: string;
    taxUnknown: string;
    domesticShippingLabel: string;
    free: string;
  }
> = {
  vi: {
    conditionLabel: "Tình trạng sản phẩm",
    condition: "Mới",
    availabilityLabel: "Tình trạng hàng",
    inStock: "Còn hàng",
    outOfStock: "Hết hàng",
    taxLabel: "Thuế tại nội địa",
    taxUnknown: "Chưa xác định",
    domesticShippingLabel: "Cước vận chuyển nội địa",
    free: "Miễn phí",
  },
  en: {
    conditionLabel: "Product condition",
    condition: "New",
    availabilityLabel: "Availability",
    inStock: "In stock",
    outOfStock: "Out of stock",
    taxLabel: "Domestic tax",
    taxUnknown: "Not specified",
    domesticShippingLabel: "Domestic shipping",
    free: "Free",
  },
  ja: {
    conditionLabel: "商品状態",
    condition: "新品",
    availabilityLabel: "在庫状況",
    inStock: "在庫あり",
    outOfStock: "在庫切れ",
    taxLabel: "国内税",
    taxUnknown: "未設定",
    domesticShippingLabel: "国内送料",
    free: "無料",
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
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard");
  const [notice, setNotice] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [reviews, setReviews] = useState<ProductReview[]>([]);

  useEffect(() => {
    let isActive = true;

    const loadProduct = async () => {
      if (!id) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setNotFound(false);
      setError("");
      setProduct(null);
      setQuantity(1);
      setActiveMediaIndex(0);
      setNotice("");

      try {
        const data = await ProductService.getById(id);
        if (!isActive) return;

        if (!data) {
          setNotFound(true);
          return;
        }

        if (data.status === "pending" || data.status === "hidden") {
          setError("Sản phẩm này chưa được hiển thị trên cửa hàng.");
        } else {
          setProduct(data);
        }
      } catch (requestError) {
        if (!isActive) return;

        if (isAxiosError(requestError) && requestError.response?.status === 404) {
          setNotFound(true);
        } else {
          setError("Không tải được thông tin sản phẩm. Vui lòng thử lại.");
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void loadProduct();

    return () => {
      isActive = false;
    };
  }, [id, reloadKey]);

  useEffect(() => {
    let isActive = true;

    if (!product) {
      setRelatedProducts([]);
      return () => {
        isActive = false;
      };
    }

    const loadRelatedProducts = async () => {
      try {
        const products = await ProductService.getAll();
        if (!isActive) return;

        const category = product.category.trim().toLocaleLowerCase();
        setRelatedProducts(
          products
            .filter(
              (item) =>
                item.id !== product.id &&
                item.status !== "pending" &&
                item.status !== "hidden" &&
                item.category.trim().toLocaleLowerCase() === category,
            )
            .slice(0, 6),
        );
      } catch {
        if (isActive) setRelatedProducts([]);
      }
    };

    void loadRelatedProducts();

    return () => {
      isActive = false;
    };
  }, [product]);

    useEffect(() => {
    const loadReviews= () => {
      setReviews(id ? reviewService.getByProductId(id): []);
    };
    loadReviews();
    window.addEventListener(REVIEW_UPDATED_EVENT, loadReviews);
    window.addEventListener("storage", loadReviews);

    return () => {
      window.removeEventListener(REVIEW_UPDATED_EVENT, loadReviews);
      window.removeEventListener("storage", loadReviews);
    };
  }, [id]);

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
  const statusCopy = PRODUCT_STATUS_COPY[language];
  const details: { key: ProductDetailKey; value: string | number | undefined }[] = product
    ? [
        { key: "category", value: getLocalizedDetailValue(categoryName, language) },
        { key: "warehouse", value: getLocalizedDetailValue(product.stock, language) },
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
    if (!user) {
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}${location.hash}` },
      });
      return;
    }
    if (!product || product.stock < 1) return;
    cartService.addItem(product, quantity, shippingMethod);
    setNotice(`Đã thêm ${quantity} sản phẩm vào giỏ hàng.`);
  };

  const buyNow = () => {
    if (!user) {
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}${location.hash}` },
      });
      return;
    }
    if (!product || product.stock < 1) return;
    cartService.addItem(product, quantity, shippingMethod);
    setCheckoutOpen(true);
  };

  const averageRating = reviews.length ? reviews.reduce((Sum, review) => Sum + review.rating, 0) / reviews.length: 0;

  if (!isLoading && notFound) {
    return <NotFoundPage />;
  }

  return (
    <main className="product-detail-page">
      <Link to="/products" className="product-detail-back">
        <i className="bi bi-arrow-left" aria-hidden="true" />
        Quay lại
      </Link>

      {isLoading && (
        <Loading fullPage message="Đang tải thông tin sản phẩm..." />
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
                    <i
                      key={index}
                      className={`bi ${
                        index < Math.round(averageRating) ? "bi-star-fill" : "bi-star"
                      }`}
                    />
                  ))}
                </span>

                <span>
                  {reviews.length
                    ? `${averageRating.toFixed(1)} · ${reviews.length} đánh giá`
                    : "Chưa có đánh giá"}
                </span>
              </div>

              <div className="product-detail-price">{display.price}</div>

              <dl className="product-detail-status-list">
                <div>
                  <dt>{statusCopy.conditionLabel}</dt>
                  <dd>{statusCopy.condition}</dd>
                </div>
                <div>
                  <dt>{statusCopy.availabilityLabel}</dt>
                  <dd>{product.stock > 0 ? statusCopy.inStock : statusCopy.outOfStock}</dd>
                </div>
                <div>
                  <dt>{statusCopy.taxLabel}</dt>
                  <dd>{statusCopy.taxUnknown}</dd>
                </div>
                <div>
                  <dt>{statusCopy.domesticShippingLabel}</dt>
                  <dd>{statusCopy.free}</dd>
                </div>
              </dl>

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
                <strong>{reviews.length ? averageRating.toFixed(1) : "0.0"}</strong>
                <span className="product-review-stars" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <i
                      key={index}
                      className={`bi ${
                        index < Math.round(averageRating) ? "bi-star-fill" : "bi-star"
                      }`}
                    />
                  ))}
                </span>
                <span>{reviews.length} đánh giá</span>
              </div>

              {reviews.length === 0 ? (
                <p className="product-reviews-empty">Sản phẩm chưa có nhận xét nào.</p>
              ) : (
                <div className="product-review-list">
                  {reviews.map((review) => (
                    <article className="product-review-item" key={review.id}>
                      <header>
                        <strong>{review.userEmail.split("@")[0] || "Khách hàng"}</strong>
                        <time>
                          {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                        </time>
                      </header>

                      <div className="product-review-item-stars" aria-label={`${review.rating} sao`}>
                        {Array.from({ length: 5 }, (_, index) => (
                          <i
                            key={index}
                            className={`bi ${
                              index < review.rating ? "bi-star-fill" : "bi-star"
                            }`}
                          />
                        ))}
                      </div>

                      {review.comment && <p>{review.comment}</p>}

                      {review.media.some((media) => media.type === "image") && (
                        <div className="product-review-media">
                          {review.media
                            .filter((media) => media.type === "image")
                            .map((media) => (
                              <a
                                href={media.url}
                                target="_blank"
                                rel="noreferrer"
                                key={media.url}
                              >
                                <img src={media.url} alt={media.name} />
                              </a>
                            ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
          </section>

          {relatedProducts.length > 0 && (
            <section className="product-detail-section product-related-section">
              <h2>
                {language === "en"
                  ? "Related products"
                  : language === "ja"
                    ? "関連商品"
                    : "Sản phẩm liên quan"}
              </h2>
              <div className="product-related-grid">
                {relatedProducts.map((relatedProduct) => {
                  const relatedDisplay = getProductDisplay(relatedProduct, language);

                  return (
                    <Link
                      className="product-related-card sound-hover-card"
                      key={relatedProduct.id}
                      to={`/products/${relatedProduct.id}`}
                      data-sound-hover="true"
                      data-sound-click="true"
                    >
                      <img src={relatedProduct.image} alt={relatedDisplay.name} />
                      <span className="product-related-category">
                        {getCategoryLabel(relatedProduct.category, categories, language)}
                      </span>
                      <strong>{relatedDisplay.name}</strong>
                      <span className="product-related-price">{relatedDisplay.price}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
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
