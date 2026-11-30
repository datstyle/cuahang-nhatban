import { useEffect, useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import useAuth from "../types/useAuth";
import type { StorefrontContext } from "../layouts/MainLayouts";
import { cartService } from "../services/cartService";
import { orderService } from "../services/orderService";
import type { OrderPaymentStatus } from "../services/orderService";
import { ProductService } from "../services/productService";
import { settingsService } from "../services/settingsService";
import type { CartItem } from "../types";
import { getCategoryLabel, getProductDisplay } from "../utils/localize";
import "../css/CheckoutModal.css";

type ShippingMethod = NonNullable<CartItem["shippingMethod"]>;
type AdditionalService = "basic" | "gift-wrap" | "protective-packaging";
type CheckoutStep = "checkout" | "transfer";

const BANK_ACCOUNT = {
  bank: "TCB",
  bankName: "Techcombank",
  accountNumber: "19077711827017",
  accountDisplay: "1907 7711 8270 17",
  accountName: "TRAN TAN DAT",
};

const ADDITIONAL_SERVICES: Record<AdditionalService, { label: string; fee: number }> = {
  basic: { label: "Gói cơ bản", fee: 0 },
  "gift-wrap": { label: "Gói quà tặng", fee: 15000 },
  "protective-packaging": { label: "Đóng gói chống sốc", fee: 10000 },
};

interface CheckoutModalProps {
  productIds: string[];
  voucherCode?: string;
  onClose: () => void;
}

const SHIPPING_METHODS: Record<ShippingMethod, { label: string; fee: number }> = {
  standard: { label: "Đường biển - Tiết kiệm", fee: 25000 },
  express: { label: "Đường hàng không - Nhanh", fee: 40000 },
};

const formatVnd = (amount: number) => `${amount.toLocaleString("vi-VN")} ₫`;

export default function CheckoutModal({ productIds, voucherCode = "", onClose }: CheckoutModalProps) {
  const { language, categories } = useOutletContext<StorefrontContext>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const selectedIds = new Set(productIds);
  const [items, setItems] = useState<CartItem[]>(() =>
    cartService.getItems().filter((item) => selectedIds.has(item.product.id)),
  );
  const savedAddresses = user?.email
    ? settingsService.load(user.email).addresses
    : [];
  const defaultAddress = savedAddresses.find((address) => address.isDefault) ?? savedAddresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.id ?? "");
  const [showAddressOptions, setShowAddressOptions] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("bank");
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>("checkout");
  const [transferReference] = useState(() => `JPS${Date.now().toString().slice(-8)}`);
  const [qrFailed, setQrFailed] = useState(false);
  const [additionalServices, setAdditionalServices] = useState<Record<string, AdditionalService>>({});
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showVoucherInput, setShowVoucherInput] = useState(false);
  const [currentVoucher, setCurrentVoucher] = useState(voucherCode);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const selectedAddress = savedAddresses.find((address) => address.id === selectedAddressId);
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );
  const shippingTotal = items.reduce(
    (total, item) => total + SHIPPING_METHODS[item.shippingMethod ?? "standard"].fee,
    0,
  );
  const additionalServiceTotal = items.reduce((total, item) => {
    const service = additionalServices[item.product.id] ?? "basic";
    return total + ADDITIONAL_SERVICES[service].fee * item.quantity;
  }, 0);
  const total = subtotal + shippingTotal + additionalServiceTotal;
  const transferMemo = `JAPANSHOP ${transferReference}`;
  const transferQrUrl = `https://img.vietqr.io/image/${BANK_ACCOUNT.bank}-${BANK_ACCOUNT.accountNumber}-compact2.png?${new URLSearchParams({
    amount: String(total),
    addInfo: transferMemo,
    accountName: BANK_ACCOUNT.accountName,
  })}`;
  const productGroups = items.reduce<Map<string, CartItem[]>>((groups, item) => {
    const category = item.product.category;
    groups.set(category, [...(groups.get(category) ?? []), item]);
    return groups;
  }, new Map());

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const keepSelectedItems = (updatedItems: CartItem[]) =>
    updatedItems.filter((item) => selectedIds.has(item.product.id));

  const updateQuantity = (productId: string, quantity: number) => {
    setItems(keepSelectedItems(cartService.setQuantity(productId, quantity)));
  };

  const updateShippingMethod = (productId: string, method: ShippingMethod) => {
    setItems(keepSelectedItems(cartService.setShippingMethod(productId, method)));
  };

  const handleOverlayMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedAddress) {
      setNotice("Vui lòng thêm địa chỉ nhận hàng trong phần Cài đặt.");
      return;
    }

    if (!acceptedTerms) {
      setNotice("Vui lòng đồng ý với điều khoản và chính sách của Japan Shop.");
      return;
    }

    if (paymentMethod === "bank") {
      setQrFailed(false);
      setCheckoutStep("transfer");
      return;
    }

    placeOrder("Thanh toán khi nhận hàng", "unpaid");
  };

  const placeOrder = async (method: string, paymentStatus: OrderPaymentStatus) => {
    if (!selectedAddress || isPlacingOrder) return;

    setIsPlacingOrder(true);
    setNotice("");

    const requestedQuantities = new Map<string, number>();
    items.forEach((item) => {
      requestedQuantities.set(
        item.product.id,
        (requestedQuantities.get(item.product.id) ?? 0) + item.quantity,
      );
    });

    const updatedStocks: { productId: string; previousStock: number }[] = [];
    const restoreStock = async () => {
      await Promise.allSettled(
        updatedStocks.map(({ productId, previousStock }) =>
          ProductService.updateStock(productId, previousStock),
        ),
      );
    };

    try {
      const currentProducts = await Promise.all(
        Array.from(requestedQuantities.keys()).map((productId) =>
          ProductService.getById(productId),
        ),
      );

      for (const product of currentProducts) {
        const requested = requestedQuantities.get(product.id) ?? 0;
        if (product.stock < requested) {
          throw new Error(
            `Sản phẩm “${getProductDisplay(product, language).name}” chỉ còn ${product.stock} sản phẩm trong kho. Vui lòng cập nhật giỏ hàng.`,
          );
        }
      }

      for (const product of currentProducts) {
        const requested = requestedQuantities.get(product.id) ?? 0;
        updatedStocks.push({ productId: product.id, previousStock: product.stock });
        await ProductService.updateStock(product.id, product.stock - requested);
      }

      orderService.create({
        id: transferReference,
        userEmail: user?.email?.trim().toLowerCase() ?? "",
        customerName: selectedAddress.recipient,
        phone: selectedAddress.phone,
        address: selectedAddress.address,
        paymentMethod: method,
        paymentStatus,
        status: "pending",
        subtotal,
        shippingTotal,
        additionalServiceTotal,
        total,
        items: items.map((item) => {
          const serviceKey = additionalServices[item.product.id] ?? "basic";
          const service = ADDITIONAL_SERVICES[serviceKey];

          return {
            productId: item.product.id,
            name: getProductDisplay(item.product, language).name,
            image: item.product.image,
            shopName: `${getCategoryLabel(item.product.category, categories, language)} Shop`,
            unitPrice: item.product.price,
            quantity: item.quantity,
            additionalService: service.label,
            additionalServiceFee: service.fee * item.quantity,
          };
        }),
      });

      cartService.removeItems(productIds);
      navigate("/products", {
        state: { justPlacedOrderId: transferReference },
      });
    } catch (error) {
      if (updatedStocks.length > 0) await restoreStock();
      setNotice(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật tồn kho để tạo đơn hàng. Vui lòng thử lại.",
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };
  const confirmTransfer = () => placeOrder("Chuyển khoản", "paid");

  if (items.length === 0) return null;

  return (
    <div className="checkout-modal-backdrop" onMouseDown={handleOverlayMouseDown}>
      <section
        className="checkout-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="checkout-modal-close"
          aria-label="Đóng cửa sổ thanh toán"
          onClick={onClose}
        >
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>

        <h1 id="checkout-modal-title">
          {checkoutStep === "checkout"
            ? "Thanh toán"
            : "Quét mã chuyển khoản"}
        </h1>

        {checkoutStep === "checkout" ? (
        <form className="checkout-modal-layout" onSubmit={handleSubmit}>
          <div className="checkout-modal-main">
            <section className="checkout-modal-card checkout-modal-address">
              <div className="checkout-modal-section-heading">
                <h2>
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  Thông tin nhận hàng
                </h2>
                {savedAddresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAddressOptions((open) => !open)}
                  >
                    Bạn muốn giao địa chỉ khác? <strong>Thay đổi</strong>
                  </button>
                )}
              </div>

              {selectedAddress ? (
                <div className="checkout-modal-address-content">
                  <span>{selectedAddress.phone}</span>
                  <div>
                    <strong>{selectedAddress.recipient}</strong>
                    {selectedAddress.isDefault && <small>Mặc định</small>}
                    <p>{selectedAddress.address}</p>
                  </div>
                </div>
              ) : (
                <div className="checkout-modal-no-address">
                  <span>Chưa có địa chỉ nhận hàng.</span>
                  <Link to="/settings#addresses">Thêm địa chỉ</Link>
                </div>
              )}

              {showAddressOptions && (
                <div className="checkout-modal-address-options">
                  {savedAddresses.map((address) => (
                    <label key={address.id}>
                      <input
                        type="radio"
                        name="checkout-address"
                        checked={selectedAddressId === address.id}
                        onChange={() => setSelectedAddressId(address.id)}
                      />
                      <span>{address.recipient} · {address.phone} · {address.address}</span>
                    </label>
                  ))}
                </div>
              )}
            </section>

            {Array.from(productGroups, ([category, groupItems]) => (
              <section className="checkout-modal-card checkout-modal-store" key={category}>
                <div className="checkout-modal-store-heading">
                  <span>{getCategoryLabel(category, categories, language)} Shop</span>
                  <span><i className="bi bi-truck" aria-hidden="true" /> Giao hàng đến địa chỉ nhận</span>
                </div>

                {groupItems.map((item) => {
                  const display = getProductDisplay(item.product, language);
                  const shippingMethod = item.shippingMethod ?? "standard";

                  return (
                    <div className="checkout-modal-product" key={item.product.id}>
                      <div className="checkout-modal-product-row">
                        {item.product.image ? (
                          <img src={item.product.image} alt="" />
                        ) : (
                          <span className="checkout-modal-product-placeholder">
                            <i className="bi bi-image" aria-hidden="true" />
                          </span>
                        )}
                        <div className="checkout-modal-product-name">
                          <strong>{display.name}</strong>
                          <span>Xuất xứ: {item.product.shipsFrom || "Nhật Bản"}</span>
                        </div>
                        <strong className="checkout-modal-unit-price">{formatVnd(item.product.price)}</strong>
                        <div className="checkout-modal-quantity">
                          <button
                            type="button"
                            aria-label="Giảm số lượng"
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          >−</button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Tăng số lượng"
                            disabled={item.quantity >= item.product.stock}
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          >+</button>
                        </div>
                        <strong className="checkout-modal-line-total">
                          {formatVnd(item.product.price * item.quantity)}
                        </strong>
                      </div>

                      <div className="checkout-modal-options">
                        <label>
                          Phương thức vận chuyển
                          <select
                            value={shippingMethod}
                            onChange={(event) =>
                              updateShippingMethod(item.product.id, event.target.value as ShippingMethod)
                            }
                          >
                            {Object.entries(SHIPPING_METHODS).map(([method, option]) => (
                              <option value={method} key={method}>{option.label}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Dịch vụ thêm
                          <select
                            value={additionalServices[item.product.id] ?? "basic"}
                            onChange={(event) =>
                              setAdditionalServices((current) => ({
                                ...current,
                                [item.product.id]: event.target.value as AdditionalService,
                              }))
                            }
                          >
                            {Object.entries(ADDITIONAL_SERVICES).map(([service, option]) => (
                              <option value={service} key={service}>
                                {option.label} - {formatVnd(option.fee)}
                                {option.fee > 0 ? "/sản phẩm" : ""}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Ghi chú
                          <input
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            placeholder="Ghi chú cho shop"
                          />
                        </label>
                        <label>
                          Mã giảm giá
                          {showVoucherInput ? (
                            <input
                              value={currentVoucher}
                              onChange={(event) => setCurrentVoucher(event.target.value.toUpperCase())}
                              placeholder="Nhập mã voucher"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => setShowVoucherInput(true)}
                            >
                              {currentVoucher || "Chọn mã giảm giá"}
                            </button>
                          )}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </section>
            ))}
          </div>

          <aside className="checkout-modal-summary">
            <h2>Hóa đơn</h2>
            <label className="checkout-modal-payment">
              <span>Hình thức thanh toán:</span>
              <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
                <option value="bank">Chuyển khoản</option>
                <option value="cod">Thanh toán khi nhận hàng</option>
              </select>
            </label>

            <div className="checkout-modal-divider" />
            <div className="checkout-modal-total-row">
              <span>Tổng tiền sản phẩm</span>
              <strong>{formatVnd(subtotal)}</strong>
            </div>
            <div className="checkout-modal-total-row">
              <span>Phí vận chuyển</span>
              <strong>{formatVnd(shippingTotal)}</strong>
            </div>
            <div className="checkout-modal-total-row">
              <span>Phí dịch vụ thêm</span>
              <strong>{formatVnd(additionalServiceTotal)}</strong>
            </div>
            {currentVoucher && (
              <div className="checkout-modal-total-row checkout-modal-voucher-note">
                <span>Voucher {currentVoucher}</span>
                <strong>Chưa áp dụng</strong>
              </div>
            )}
            <div className="checkout-modal-divider" />
            <div className="checkout-modal-total-row checkout-modal-grand-total">
              <strong>Tổng tiền:</strong>
              <strong>{formatVnd(total)}</strong>
            </div>
            <label className="checkout-modal-terms">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(event) => {
                  setAcceptedTerms(event.target.checked);
                  setNotice("");
                }}
              />
              <span>Đồng ý với điều khoản và chính sách của Japan Shop</span>
            </label>

            {notice && <p className="checkout-modal-notice" role="status">{notice}</p>}
            <button
              type="submit"
              className="checkout-modal-submit"
              disabled={!selectedAddress || !acceptedTerms || isPlacingOrder}
            >
              {isPlacingOrder ? "Đang xử lý..." : "Thanh toán"}
            </button>
          </aside>
        </form>
        ) : (
          <div className="checkout-transfer-view">
            <button
              type="button"
              className="checkout-transfer-back"
              onClick={() => setCheckoutStep("checkout")}
            >
              <i className="bi bi-arrow-left" aria-hidden="true" /> Quay lại hóa đơn
            </button>
            <div className="checkout-transfer-layout">
              <section className="checkout-transfer-qr-card">
                <p>Quét mã bằng ứng dụng ngân hàng để chuyển khoản</p>
                {qrFailed ? (
                  <div className="checkout-transfer-qr-error" role="status">
                    Không tải được mã QR. Bạn vẫn có thể chuyển khoản theo thông tin bên cạnh.
                  </div>
                ) : (
                  <img
                    src={transferQrUrl}
                    alt={`Mã QR chuyển ${formatVnd(total)} đến ${BANK_ACCOUNT.accountName}`}
                    onError={() => setQrFailed(true)}
                  />
                )}
                <span>Kiểm tra đúng người nhận, số tiền và nội dung trước khi xác nhận.</span>
              </section>

              <aside className="checkout-transfer-details">
                <h2>Thông tin chuyển khoản</h2>
                <dl>
                  <div><dt>Ngân hàng</dt><dd>{BANK_ACCOUNT.bankName}</dd></div>
                  <div><dt>Chủ tài khoản</dt><dd>{BANK_ACCOUNT.accountName}</dd></div>
                  <div><dt>Số tài khoản</dt><dd>{BANK_ACCOUNT.accountDisplay}</dd></div>
                  <div><dt>Số tiền</dt><dd>{formatVnd(total)}</dd></div>
                  <div><dt>Nội dung</dt><dd>{transferMemo}</dd></div>
                </dl>
                {notice && <p className="checkout-modal-notice" role="status">{notice}</p>}
                <button type="button" onClick={confirmTransfer} disabled={isPlacingOrder}>
                  {isPlacingOrder ? "Đang xử lý..." : "Tôi đã chuyển khoản"}
                </button>
                <p className="checkout-transfer-demo-note">
                  Bản demo sẽ xác nhận thành công sau khi bạn bấm nút. Website chưa tự đối soát giao dịch với ngân hàng.
                </p>
              </aside>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
