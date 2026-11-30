import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useLocation } from "react-router-dom";
import useAuth from "../../types/useAuth";
import { ORDER_UPDATED_EVENT, orderService } from "../../services/orderService";
import type { OrderStatus, ShopOrder } from "../../services/orderService";
import { reviewService, REVIEW_UPDATED_EVENT } from "../../services/reviewService";
import type { ProductReview, ReviewMedia } from "../../services/reviewService";
import { uploadReviewMedia } from "../../services/imageHostingService";
import "../../css/BuyPage.css";

type OrderTab =
  | "all"
  | "awaiting-confirmation"
  | "awaiting-pickup"
  | "shipping"
  | "delivered"
  | "cancelled"
  | "refund"
  | "reviewed";

interface OrderFilters {
  keyword: string;
  date: string;
  payment: string;
  seller: string;
  status: string;
  minPrice: string;
  maxPrice: string;
}

interface OrderRow {
  order: ShopOrder;
  item: ShopOrder["items"][number];
  statusTab: OrderTab;
  review?: ProductReview;
}

interface ReviewAttachment {
  file: File;
  previewUrl: string;
}

const orderTabs: { id: OrderTab; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "awaiting-confirmation", label: "Chờ xác nhận" },
  { id: "awaiting-pickup", label: "Chờ lấy hàng" },
  { id: "shipping", label: "Chờ giao hàng" },
  { id: "delivered", label: "Đã giao" },
  { id: "cancelled", label: "Đã hủy" },
  { id: "refund", label: "Yêu cầu hoàn tiền" },
  { id: "reviewed", label: "Đã đánh giá" },
];

const initialFilters: OrderFilters = {
  keyword: "",
  date: "",
  payment: "all",
  seller: "",
  status: "all",
  minPrice: "",
  maxPrice: "",
};

const CANCELLATION_REASONS = [
  "Tôi đổi ý, không muốn mua nữa",
  "Đặt nhầm sản phẩm hoặc số lượng",
  "Tìm được sản phẩm khác phù hợp hơn",
  "Thời gian giao hàng lâu",
  "Lý do khác",
];

const getOrderTab = (order: ShopOrder): OrderTab => {
  if (order.status === "cancelled") return "cancelled";
  if (order.status === "shipping") return "shipping";
  if (order.status === "completed") return "delivered";
  if (order.status === "processing") return "awaiting-pickup";
  return "awaiting-confirmation";
};

const getStatusLabel = (status: OrderStatus) => {
  const labels: Record<OrderStatus, string> = {
    pending: "Chờ xác nhận",
    processing: "Chờ lấy hàng",
    shipping: "Chờ giao hàng",
    completed: "Đã giao",
    cancelled: "Đã hủy",
  };
  return labels[status];
};

const formatVnd = (amount: number) => `${amount.toLocaleString("vi-VN")} ₫`;

const toLocalDateInput = (dateString: string) => {
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export default function BuyPage() {
  const { user } = useAuth();
  const location = useLocation();
  const routeState = location.state as { justPlacedOrderId?: string } | null;
  const justPlacedOrderId = routeState?.justPlacedOrderId;
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [activeTab, setActiveTab] = useState<OrderTab>(() =>
    justPlacedOrderId ? "awaiting-confirmation" : "all",
  );
  const [filters, setFilters] = useState<OrderFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<OrderFilters>(initialFilters);
  const [hasSearched, setHasSearched] = useState(false);
  const [cancelingOrderId, setCancelingOrderId] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellationNote, setCancellationNote] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<ShopOrder | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    order: ShopOrder;
    item: ShopOrder["items"][number];
  } | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewImages, setReviewImages] = useState<ReviewAttachment[]>([]);
  const [reviewVideo, setReviewVideo] = useState<ReviewAttachment | null>(null);
  const [reviewError, setReviewError] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const previewUrls = useRef(new Set<string>());

  useEffect(() => {
    const loadOrders = () => {
      setOrders(user?.email ? orderService.getByUserEmail(user.email) : []);
      setReviews(user?.email ? reviewService.getByUserEmail(user.email) : []);
    };

    loadOrders();
    window.addEventListener("storage", loadOrders);
    window.addEventListener(ORDER_UPDATED_EVENT, loadOrders);
    window.addEventListener(REVIEW_UPDATED_EVENT, loadOrders);
    return () => {
      window.removeEventListener("storage", loadOrders);
      window.removeEventListener(ORDER_UPDATED_EVENT, loadOrders);
      window.removeEventListener(REVIEW_UPDATED_EVENT, loadOrders);
    };
  }, [user?.email]);

  useEffect(() => () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current.clear();
  }, []);

  const updateFilter = (key: keyof OrderFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedFilters(filters);
    setHasSearched(true);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setHasSearched(false);
    setActiveTab("all");
  };

  const openCancellationDialog = (orderId: string) => {
    setCancelingOrderId(orderId);
    setCancellationReason("");
    setCancellationNote("");
  };

  const closeCancellationDialog = () => {
    setCancelingOrderId(null);
    setCancellationReason("");
    setCancellationNote("");
  };

  const handleCancelOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cancelingOrderId || !cancellationReason) return;

    const reason = cancellationReason === "Lý do khác"
      ? cancellationNote.trim()
      : cancellationReason;
    if (!reason) return;

    const updatedOrders = orderService.cancel(cancelingOrderId, reason);
    setOrders(user?.email
      ? updatedOrders.filter((order) => order.userEmail.toLowerCase() === user.email?.toLowerCase())
      : []);
    setActiveTab("cancelled");
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setHasSearched(false);
    closeCancellationDialog();
  };

  const openReviewDialog = (order: ShopOrder, item: ShopOrder["items"][number]) => {
    setReviewTarget({ order, item });
    setReviewRating(0);
    setReviewComment("");
    setReviewError("");
    setReviewImages([]);
    setReviewVideo(null);
  };

  const clearReviewForm = () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current.clear();
    setReviewTarget(null);
    setReviewRating(0);
    setReviewComment("");
    setReviewImages([]);
    setReviewVideo(null);
    setReviewError("");
  };

  const createReviewAttachment = (file: File): ReviewAttachment => {
    const previewUrl = URL.createObjectURL(file);
    previewUrls.current.add(previewUrl);
    return { file, previewUrl };
  };

  const removeReviewAttachment = (previewUrl: string) => {
    URL.revokeObjectURL(previewUrl);
    previewUrls.current.delete(previewUrl);
  };

  const handleReviewImagesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const availableSlots = Math.max(0, 8 - reviewImages.length);
    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    const smallFiles = validFiles.filter((file) => file.size <= 15 * 1024 * 1024);

    if (validFiles.length !== files.length) {
      setReviewError("Chỉ có thể thêm tệp hình ảnh ở mục này.");
    } else if (smallFiles.length !== validFiles.length) {
      setReviewError("Mỗi ảnh đánh giá phải nhỏ hơn 15 MB.");
    } else if (files.length > availableSlots) {
      setReviewError("Bạn có thể đính kèm tối đa 8 ảnh.");
    } else {
      setReviewError("");
    }

    setReviewImages((current) => [
      ...current,
      ...smallFiles.slice(0, availableSlots).map(createReviewAttachment),
    ]);
    event.target.value = "";
  };

  const handleReviewVideoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setReviewError("Vui lòng chọn tệp video.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setReviewError("Video đánh giá phải nhỏ hơn 50 MB.");
      return;
    }

    if (reviewVideo) removeReviewAttachment(reviewVideo.previewUrl);
    setReviewVideo(createReviewAttachment(file));
    setReviewError("");
  };

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reviewTarget || !user?.email) return;
    if (reviewRating < 1 || reviewRating > 5) {
      setReviewError("Vui lòng chọn số sao đánh giá.");
      return;
    }

    setIsSubmittingReview(true);
    setReviewError("");

    try {
      const attachments: ReviewMedia[] = await Promise.all([
        ...reviewImages.map(({ file }) => uploadReviewMedia(file)),
        ...(reviewVideo ? [uploadReviewMedia(reviewVideo.file)] : []),
      ]);
      const savedReview = reviewService.save({
        orderId: reviewTarget.order.id,
        productId: reviewTarget.item.productId,
        productName: reviewTarget.item.name,
        shopName: reviewTarget.item.shopName,
        userEmail: user.email,
        rating: reviewRating,
        comment: reviewComment.trim(),
        media: attachments,
      });

      if (!savedReview) {
        setReviewError("Không lưu được đánh giá hoặc sản phẩm này đã được đánh giá.");
        return;
      }

      setReviews(reviewService.getByUserEmail(user.email));
      setActiveTab("reviewed");
      clearReviewForm();
    } catch (error) {
      setReviewError(
        error instanceof Error ? error.message : "Không gửi được đánh giá. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const rows: OrderRow[] = orders.flatMap((order) =>
    order.items.map((item) => {
      const review = reviews.find(
        (savedReview) => savedReview.orderId === order.id && savedReview.productId === item.productId,
      );
      return {
        order,
        item,
        review,
        statusTab: review ? "reviewed" : getOrderTab(order),
      };
    }),
  );

  const visibleRows = rows.filter(({ order, item, statusTab }) => {
    const rowTotal = item.unitPrice * item.quantity + item.additionalServiceFee;
    const keyword = appliedFilters.keyword.trim().toLocaleLowerCase("vi");
    const matchesTab = activeTab === "all" || statusTab === activeTab;
    const matchesKeyword =
      !keyword || `${order.id} ${item.name}`.toLocaleLowerCase("vi").includes(keyword);
    const matchesDate =
      !appliedFilters.date || toLocalDateInput(order.createdAt) === appliedFilters.date;
    const matchesPayment =
      appliedFilters.payment === "all" ||
      (appliedFilters.payment === "bank" && order.paymentMethod === "Chuyển khoản") ||
      (appliedFilters.payment === "cod" && order.paymentMethod === "Thanh toán khi nhận hàng");
    const matchesSeller =
      !appliedFilters.seller.trim() ||
      item.shopName.toLocaleLowerCase("vi").includes(appliedFilters.seller.trim().toLocaleLowerCase("vi"));
    const matchesStatus =
      appliedFilters.status === "all" || statusTab === appliedFilters.status;
    const matchesMinPrice =
      !appliedFilters.minPrice || rowTotal >= Number(appliedFilters.minPrice);
    const matchesMaxPrice =
      !appliedFilters.maxPrice || rowTotal <= Number(appliedFilters.maxPrice);

    return (
      matchesTab &&
      matchesKeyword &&
      matchesDate &&
      matchesPayment &&
      matchesSeller &&
      matchesStatus &&
      matchesMinPrice &&
      matchesMaxPrice
    );
  });

  const justPlacedOrder = orders.find((order) => order.id === justPlacedOrderId);

  return (
    <main className="buy-page">
      <nav className="buy-tabs" aria-label="Trạng thái đơn hàng">
        {orderTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={activeTab === tab.id ? "active" : ""}
            aria-pressed={activeTab === tab.id}
            data-sound-hover="true"
            data-sound-click="true"
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {justPlacedOrder?.paymentStatus === "paid" && (
        <div className="buy-payment-success" role="status">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          Thanh toán thành công. Đơn hàng #{justPlacedOrder.id} đã được ghi nhận.
        </div>
      )}

      <form className="buy-filters" onSubmit={handleSearch}>
        <label className="buy-filter-field">
          <span>Nhập đơn hàng</span>
          <input
            value={filters.keyword}
            onChange={(event) => updateFilter("keyword", event.target.value)}
            placeholder="Tên sản phẩm / Số đơn hàng"
          />
        </label>

        <label className="buy-filter-field">
          <span>Thời gian đặt hàng</span>
          <input
            type="date"
            value={filters.date}
            onChange={(event) => updateFilter("date", event.target.value)}
          />
        </label>

        <label className="buy-filter-field">
          <span>P.thức thanh toán</span>
          <select
            value={filters.payment}
            onChange={(event) => updateFilter("payment", event.target.value)}
          >
            <option value="all">Tất cả</option>
            <option value="cod">Thanh toán khi nhận hàng</option>
            <option value="bank">Chuyển khoản</option>
            <option value="wallet">Ví điện tử</option>
          </select>
        </label>

        <label className="buy-filter-field">
          <span>Người bán</span>
          <input
            value={filters.seller}
            onChange={(event) => updateFilter("seller", event.target.value)}
            placeholder="Tên người bán/ tên shop"
          />
        </label>

        <label className="buy-filter-field">
          <span>Trạng thái đơn hàng</span>
          <select
            value={filters.status}
            onChange={(event) => updateFilter("status", event.target.value)}
          >
            <option value="all">Tất cả</option>
            {orderTabs.slice(1).map((tab) => (
              <option key={tab.id} value={tab.id}>{tab.label}</option>
            ))}
          </select>
        </label>

        <div className="buy-filter-field buy-price-filter">
          <span>Số tiền</span>
          <div>
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(event) => updateFilter("minPrice", event.target.value)}
              placeholder="₫ Số tiền tối thiểu"
            />
            <span>–</span>
            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(event) => updateFilter("maxPrice", event.target.value)}
              placeholder="₫ Số tiền tối đa"
            />
          </div>
        </div>

        <div className="buy-filter-actions">
          <button type="button" className="buy-clear-button" data-sound-click="true" onClick={clearFilters}>
            Xóa các tùy chọn
          </button>
          <button type="submit" className="buy-search-button" data-sound-click="true">
            Tìm kiếm
          </button>
        </div>
      </form>

      <section className="buy-orders" aria-label="Danh sách đơn hàng">
        <div className="buy-orders-scroll">
          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Tổng số tiền</th>
                <th>Người bán</th>
                <th>Trạng thái đơn hàng</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map(({ order, item, review }) => (
                <tr key={`${order.id}-${item.productId}`}>
                  <td>
                    <div className="buy-product-cell">
                      {item.image ? <img src={item.image} alt="" /> : <i className="bi bi-image" aria-hidden="true" />}
                      <div>
                        <strong>{item.name}</strong>
                        <span>#{order.id}</span>
                      </div>
                    </div>
                  </td>
                  <td>{formatVnd(item.unitPrice)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatVnd(item.unitPrice * item.quantity + item.additionalServiceFee)}</td>
                  <td>{item.shopName || "	Truyện anime Shop"}</td>
                  <td>
                    <span className={`buy-order-status buy-order-status-${order.status}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td>
                    {order.status === "cancelled" ? (
                      <button
                        type="button"
                        className="buy-order-action buy-order-action-details"
                        onClick={() => setSelectedOrder(order)}
                      >
                        Chi tiết đơn hủy
                      </button>
                    ) : order.status === "pending" || order.status === "processing" ? (
                      <button
                        type="button"
                        className="buy-order-action"
                        onClick={() => openCancellationDialog(order.id)}
                      >
                        Hủy đơn hàng
                      </button>
                    ) : order.status === "completed" ? (
                      <button
                        type="button"
                        className="buy-order-action buy-order-action-details"
                        disabled={Boolean(review)}
                        onClick={() => openReviewDialog(order, item)}
                      >
                        {review ? "Đã đánh giá" : "Đánh giá"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="buy-order-action buy-order-action-details"
                        onClick={() => setSelectedOrder(order)}
                      >
                        Chi tiết
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="buy-empty-state">
                    {orders.length === 0
                      ? "Bạn chưa có đơn hàng."
                      : hasSearched || activeTab !== "all"
                        ? "Không tìm thấy đơn hàng phù hợp."
                        : "Bạn chưa có đơn hàng trong mục này."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {cancelingOrderId && (
        <div
          className="buy-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeCancellationDialog();
          }}
        >
          <section
            className="buy-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
          >
            <button
              type="button"
              className="buy-dialog-close"
              aria-label="Đóng"
              onClick={closeCancellationDialog}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
            <h2 id="cancel-order-title">Hủy đơn hàng</h2>
            <p>Vui lòng cho biết lý do bạn muốn hủy đơn #{cancelingOrderId}.</p>

            <form onSubmit={handleCancelOrder}>
              <label className="buy-dialog-field">
                <span>Lý do hủy</span>
                <select
                  value={cancellationReason}
                  onChange={(event) => setCancellationReason(event.target.value)}
                  required
                >
                  <option value="">Chọn lý do</option>
                  {CANCELLATION_REASONS.map((reason) => (
                    <option key={reason} value={reason}>{reason}</option>
                  ))}
                </select>
              </label>

              {cancellationReason === "Lý do khác" && (
                <label className="buy-dialog-field">
                  <span>Mô tả lý do</span>
                  <textarea
                    value={cancellationNote}
                    onChange={(event) => setCancellationNote(event.target.value)}
                    placeholder="Nhập lý do của bạn"
                    rows={3}
                    required
                  />
                </label>
              )}

              <div className="buy-dialog-actions">
                <button type="button" className="buy-dialog-secondary" onClick={closeCancellationDialog}>
                  Quay lại
                </button>
                <button
                  type="submit"
                  className="buy-dialog-primary"
                  disabled={!cancellationReason || (cancellationReason === "Lý do khác" && !cancellationNote.trim())}
                >
                  Xác nhận hủy
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {reviewTarget && (
        <div
          className="buy-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmittingReview) clearReviewForm();
          }}
        >
          <section
            className="buy-dialog buy-review-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-review-title"
          >
            <button
              type="button"
              className="buy-dialog-close"
              aria-label="Đóng"
              disabled={isSubmittingReview}
              onClick={clearReviewForm}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
            <h2 id="product-review-title">Đánh giá sản phẩm</h2>
            <div className="buy-review-product">
              {reviewTarget.item.image
                ? <img src={reviewTarget.item.image} alt="" />
                : <i className="bi bi-image" aria-hidden="true" />}
              <div>
                <strong>{reviewTarget.item.name}</strong>
                <span>{reviewTarget.item.shopName}</span>
              </div>
            </div>

            <form onSubmit={handleReviewSubmit}>
              <fieldset className="buy-review-rating">
                <legend>Chất lượng sản phẩm</legend>
                <div className="buy-review-stars">
                  {Array.from({ length: 5 }, (_, index) => {
                    const star = index + 1;
                    return (
                      <button
                        type="button"
                        key={star}
                        aria-label={`${star} sao`}
                        aria-pressed={reviewRating === star}
                        disabled={isSubmittingReview}
                        data-sound-hover="true"
                        data-sound-click="true"
                        onClick={() => setReviewRating(star)}
                      >
                        <i className={`bi ${star <= reviewRating ? "bi-star-fill" : "bi-star"}`} />
                      </button>
                    );
                  })}
                </div>
                <span>{reviewRating ? `${reviewRating}/5 sao` : "Chọn số sao"}</span>
              </fieldset>

              <label className="buy-dialog-field buy-review-comment">
                <span>Bình luận</span>
                <textarea
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
                  maxLength={1000}
                  rows={4}
                  disabled={isSubmittingReview}
                />
              </label>

              <div className="buy-review-emoji-picker" aria-label="Thêm biểu tượng">
                {[
                  "😊", "😍", "🥰", "👍", "❤️", "✨",
                ].map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    aria-label={`Thêm ${emoji}`}
                    disabled={isSubmittingReview}
                    onClick={() => setReviewComment((comment) => `${comment}${comment ? " " : ""}${emoji}`)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <div className="buy-review-upload-actions">
                <label className="buy-review-upload-button">
                  <i className="bi bi-image" aria-hidden="true" />
                  Thêm ảnh ({reviewImages.length}/8)
                  <input
                    className="buy-review-file-input"
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={isSubmittingReview || reviewImages.length >= 8}
                    onChange={handleReviewImagesChange}
                  />
                </label>
                <label className="buy-review-upload-button">
                  <i className="bi bi-camera-video" aria-hidden="true" />
                  {reviewVideo ? "Đổi video" : "Thêm video"}
                  <input
                    className="buy-review-file-input"
                    type="file"
                    accept="video/*"
                    disabled={isSubmittingReview}
                    onChange={handleReviewVideoChange}
                  />
                </label>
                <span className="buy-review-upload-hint">Tối đa 8 ảnh, 15 MB/ảnh và 1 video dưới 50 MB</span>
              </div>

              {(reviewImages.length > 0 || reviewVideo) && (
                <div className="buy-review-previews">
                  {reviewImages.map((attachment, index) => (
                    <div className="buy-review-preview" key={attachment.previewUrl}>
                      <img src={attachment.previewUrl} alt={`Ảnh đánh giá ${index + 1}`} />
                      <button
                        type="button"
                        aria-label={`Xóa ảnh ${index + 1}`}
                        disabled={isSubmittingReview}
                        onClick={() => {
                          removeReviewAttachment(attachment.previewUrl);
                          setReviewImages((images) => images.filter((image) => image !== attachment));
                        }}
                      >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  {reviewVideo && (
                    <div className="buy-review-video-preview">
                      <video src={reviewVideo.previewUrl} controls />
                      <button
                        type="button"
                        className="buy-review-remove-video"
                        disabled={isSubmittingReview}
                        onClick={() => {
                          removeReviewAttachment(reviewVideo.previewUrl);
                          setReviewVideo(null);
                        }}
                      >
                        Xóa video
                      </button>
                    </div>
                  )}
                </div>
              )}

              {reviewError && <p className="buy-review-error" role="alert">{reviewError}</p>}

              <div className="buy-dialog-actions">
                <button
                  type="button"
                  className="buy-dialog-secondary"
                  disabled={isSubmittingReview}
                  onClick={clearReviewForm}
                >
                  Để sau
                </button>
                <button
                  type="submit"
                  className="buy-dialog-primary"
                  disabled={isSubmittingReview || reviewRating === 0}
                  data-sound-click="true"
                >
                  {isSubmittingReview ? "Đang gửi..." : "Gửi đánh giá"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedOrder && (
        <div
          className="buy-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedOrder(null);
          }}
        >
          <section
            className="buy-dialog buy-order-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-detail-title"
          >
            <button
              type="button"
              className="buy-dialog-close"
              aria-label="Đóng"
              onClick={() => setSelectedOrder(null)}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
            <h2 id="order-detail-title">
              {selectedOrder.status === "cancelled" ? "Chi tiết đơn hủy" : "Chi tiết đơn hàng"}
            </h2>
            <dl className="buy-order-detail-list">
              <div><dt>Mã đơn hàng</dt><dd>#{selectedOrder.id}</dd></div>
              <div><dt>Trạng thái</dt><dd>{getStatusLabel(selectedOrder.status)}</dd></div>
              <div><dt>Thanh toán</dt><dd>{selectedOrder.paymentMethod}</dd></div>
              <div><dt>Tổng tiền</dt><dd>{formatVnd(selectedOrder.total)}</dd></div>
              {selectedOrder.cancellationReason && (
                <div><dt>Lý do hủy</dt><dd>{selectedOrder.cancellationReason}</dd></div>
              )}
            </dl>
            <div className="buy-dialog-products">
              {selectedOrder.items.map((item) => (
                <div className="buy-dialog-product" key={`${selectedOrder.id}-${item.productId}`}>
                  {item.image ? <img src={item.image} alt="" /> : <i className="bi bi-image" aria-hidden="true" />}
                  <span>{item.name} × {item.quantity}</span>
                  <strong>{formatVnd(item.unitPrice * item.quantity + item.additionalServiceFee)}</strong>
                </div>
              ))}
            </div>
            <div className="buy-dialog-actions">
              <button type="button" className="buy-dialog-primary" onClick={() => setSelectedOrder(null)}>
                Đóng
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
