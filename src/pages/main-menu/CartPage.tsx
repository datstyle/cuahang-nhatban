import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useOutletContext } from "react-router-dom";
import type { CartItem } from "../../types";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import CheckoutModal from "../../components/CheckoutModal";
import { cartService } from "../../services/cartService";
import { getCategoryLabel, getProductDisplay } from "../../utils/localize";
import "../../css/Cart.css";

const formatVnd = (amount: number) => `${amount.toLocaleString("vi-VN")} ₫`;

const shippingLabels = {
  standard: "Tiết kiệm",
  express: "Nhanh",
};

export default function CartPage() {
  const { language, categories } = useOutletContext<StorefrontContext>();
  const location = useLocation();
  const initialSelectedProductId = (
    location.state as { selectProductId?: string } | null
  )?.selectProductId;
  const [items, setItems] = useState<CartItem[]>(cartService.getItems);
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialSelectedProductId ? [initialSelectedProductId] : [],
  );
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [voucherInput, setVoucherInput] = useState("");
  const [selectedVoucher, setSelectedVoucher] = useState("");
  const [voucherMessage, setVoucherMessage] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const visibleItems = useMemo(() => {
    const keyword = submittedSearch.toLocaleLowerCase("vi");
    return items.filter((item) =>
      [item.product.name, item.product.nameEn, item.product.nameJa]
        .some((name) => name?.toLocaleLowerCase("vi").includes(keyword)),
    );
  }, [items, submittedSearch]);

  const selectedItems = items.filter((item) => selectedIds.includes(item.product.id));
  const selectedTotal = selectedItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );
  const allVisibleSelected =
    visibleItems.length > 0 && visibleItems.every((item) => selectedIds.includes(item.product.id));
  const allItemsSelected =
    items.length > 0 && items.every((item) => selectedIds.includes(item.product.id));
  const selectedQuantity = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedSearch(searchTerm.trim());
  };

  const toggleItem = (productId: string) => {
    setSelectedIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  };

  const toggleVisibleItems = () => {
    setSelectedIds((current) => {
      if (allVisibleSelected) {
        return current.filter((id) => !visibleItems.some((item) => item.product.id === id));
      }
      return [...new Set([...current, ...visibleItems.map((item) => item.product.id)])];
    });
  };

  const toggleAllItems = () => {
    setSelectedIds(allItemsSelected ? [] : items.map((item) => item.product.id));
  };

  const updateQuantity = (item: CartItem, quantity: number) => {
    setItems(cartService.setQuantity(item.product.id, quantity));
  };

  const removeItem = (productId: string) => {
    setItems(cartService.removeItem(productId));
    setSelectedIds((current) => current.filter((id) => id !== productId));
  };

  const removeSelectedItems = () => {
    setItems(cartService.removeItems(selectedIds));
    setSelectedIds([]);
  };

  const applyVoucher = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = voucherInput.trim().toUpperCase();

    if (!code) {
      setVoucherMessage("Vui lòng nhập mã voucher.");
      return;
    }

    setSelectedVoucher(code);
    setVoucherMessage("Đã ghi nhận mã voucher.");
  };

  const handlePurchase = () => {
    if (selectedItems.length === 0) return;
    setCheckoutOpen(true);
  };

  const closeCheckout = () => {
    const currentItems = cartService.getItems();
    setItems(currentItems);
    setSelectedIds((current) =>
      current.filter((id) => currentItems.some((item) => item.product.id === id)),
    );
    setCheckoutOpen(false);
  };

  return (
    <main className="cart-page">
      <div className="cart-toolbar">
        <h1>Trang Giỏ hàng</h1>
        <form className="cart-search" onSubmit={handleSearch}>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Tìm kiếm"
            aria-label="Tìm sản phẩm trong giỏ hàng"
          />
          <button type="submit" aria-label="Tìm kiếm">
            <i className="bi bi-search" aria-hidden="true" />
          </button>
        </form>
      </div>

      <section className="cart-table-card" aria-label="Sản phẩm trong giỏ hàng">
        <div className="cart-table-scroll">
          <table className="cart-table">
            <thead>
              <tr>
                <th className="cart-select-column">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleVisibleItems}
                    aria-label="Chọn tất cả sản phẩm đang hiển thị"
                  />
                </th>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Số tiền</th>
                <th>Tên shop</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.length === 0 ? (
                <tr>
                  <td className="cart-empty" colSpan={7}>
                    {items.length === 0
                      ? "Giỏ hàng của bạn đang trống."
                      : "Không tìm thấy sản phẩm trong giỏ hàng."}
                  </td>
                </tr>
              ) : (
                visibleItems.map((item) => {
                  const display = getProductDisplay(item.product, language);
                  const category = getCategoryLabel(item.product.category, categories, language);
                  const shopName = `${category || "Japan"} Shop`;

                  return (
                    <tr key={item.product.id}>
                      <td className="cart-select-column">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.product.id)}
                          onChange={() => toggleItem(item.product.id)}
                          aria-label={`Chọn ${display.name}`}
                        />
                      </td>
                      <td>
                        <div className="cart-product-cell">
                          {item.product.image ? (
                            <img src={item.product.image} alt="" />
                          ) : (
                            <span className="cart-product-placeholder">
                              <i className="bi bi-image" aria-hidden="true" />
                            </span>
                          )}
                          <span>{display.name}</span>
                        </div>
                      </td>
                      <td>{display.price}</td>
                      <td>
                        <div className="cart-quantity-control">
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${display.name}`}
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(item, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${display.name}`}
                            disabled={item.quantity >= item.product.stock}
                            onClick={() => updateQuantity(item, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="cart-line-total">
                        {formatVnd(item.product.price * item.quantity)}
                      </td>
                      <td>
                        <span>{shopName}</span>
                        <small className="cart-shipping-label">
                          Giao hàng {shippingLabels[item.shippingMethod ?? "standard"]}
                        </small>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="cart-remove-button"
                          onClick={() => removeItem(item.product.id)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </section>

      <div className="cart-bottom-panel">
        <div className="cart-voucher-row">
          <span className="cart-voucher-title">
            <i className="bi bi-tag" aria-hidden="true" />
            Japan Voucher
          </span>
          <button
            type="button"
            className="cart-voucher-toggle"
            aria-expanded={voucherOpen}
            onClick={() => setVoucherOpen((open) => !open)}
          >
            {selectedVoucher || "Chọn hoặc nhập mã voucher"}
            <i className={`bi ${voucherOpen ? "bi-chevron-up" : "bi-chevron-right"}`} aria-hidden="true" />
          </button>
        </div>

        {voucherOpen && (
          <form className="cart-voucher-form" onSubmit={applyVoucher}>
            <label htmlFor="cart-voucher-code">Mã voucher</label>
            <input
              id="cart-voucher-code"
              value={voucherInput}
              onChange={(event) => {
                setVoucherInput(event.target.value);
                setVoucherMessage("");
              }}
              placeholder="Nhập mã voucher"
            />
            <button type="submit">Lưu mã</button>
            {voucherMessage && <span role="status">{voucherMessage}</span>}
          </form>
        )}

        <div className="cart-checkout-bar">
          <label className="cart-select-all">
            <input
              type="checkbox"
              checked={allItemsSelected}
              onChange={toggleAllItems}
              aria-label="Chọn tất cả sản phẩm trong giỏ"
            />
            <span>Chọn tất cả</span>
          </label>
          <button
            type="button"
            className="cart-delete-selected"
            disabled={selectedIds.length === 0}
            onClick={removeSelectedItems}
          >
            Xóa
          </button>
          <div className="cart-checkout-total">
            <span>Tổng cộng ({selectedQuantity} sản phẩm):</span>
            <strong>{formatVnd(selectedTotal)}</strong>
          </div>
          <button
            type="button"
            className="cart-buy-button"
            disabled={selectedItems.length === 0}
            onClick={handlePurchase}
          >
            Mua hàng
          </button>
        </div>
      </div>

      {checkoutOpen && (
        <CheckoutModal
          productIds={selectedItems.map((item) => item.product.id)}
          voucherCode={selectedVoucher}
          onClose={closeCheckout}
        />
      )}
    </main>
  );
}
