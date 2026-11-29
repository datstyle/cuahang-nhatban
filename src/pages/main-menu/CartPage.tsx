import { useState } from "react";
import type { FormEvent } from "react";
import "../../css/Cart.css";
import { useOutletContext } from "react-router-dom";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import useCart from "../../hooks/useCart";
import { getProductDisplay } from "../../utils/localize";
import useLanguage from "../../hooks/useLanguage";

export default function CartPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedSearch(searchTerm.trim());
  };

  const { language } = useOutletContext<StorefrontContext>();
  const { items, updateQuantity, removeItem } = useCart();

  const keyword = submittedSearch.toLowerCase();
  const visibleItems = items.filter(({ product }) =>
    !keyword ||
    [product.name, product.nameEn, product.nameJa].some((n) =>
      n?.toLowerCase().includes(keyword),
    ),
  );

  const {t} = useLanguage();

  return (
    <div className="cart-page">
      <div className="cart-toolbar">
        <h1>{t("cart.title")}</h1>
        <form className="cart-search" onSubmit={handleSearch}>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={t("cart.searchPlaceholder")}
            aria-label={t("cart.searchLabel")}
          />
          <button type="submit" aria-label={t("cart.searchPlaceholder")}>
            <i className="bi bi-search" aria-hidden="true" />
          </button>
        </form>
      </div>

      <section className="cart-table-card" aria-label={t("cart.tableLabel")}>
        <div className="cart-table-scroll">
          <table className="cart-table">
            <thead>
              <tr>
                <th className="cart-select-column">
                  <input type="checkbox" aria-label={t("cart.selectAll")} />
                </th>
                <th>{t("cart.colProduct")}</th>
                <th>{t("cart.colPrice")}</th>
                <th>{t("cart.colQty")}</th>
                <th>{t("cart.colAmount")}</th>
                <th>{t("cart.colShop")}</th>
                <th>{t("cart.colAction")}</th>
              </tr>
            </thead>

            <tbody>
              {visibleItems.map(({ product, quantity }) => {
                const display = getProductDisplay(product, language);
                return (
                  <tr key={product.id}>
                    <td className="cart-select-column">
                      <input type="checkbox" aria-label={`Chọn ${display.name}`} />
                    </td>
                    <td>{display.name}</td>
                    <td>{display.price}</td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        max={product.stock}
                        value={quantity}
                        onChange={(e) => updateQuantity(product.id, Number(e.target.value))}
                        aria-label={`Số lượng ${display.name}`}
                      />
                    </td>
                    <td>
                      {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })
                        .format(product.price * quantity)}
                    </td>
                    <td>Japan Shop</td>
                    <td>
                      <button type="button" onClick={() => removeItem(product.id)}>{t("cart.remove")}</button>
                    </td>
                  </tr>
                );
              })}

              {visibleItems.length === 0 && (
                <tr>
                  <td className="cart-empty" colSpan={7}>
                    {submittedSearch
                      ? t("cart.notFound")
                      : t("cart.empty")}
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </section>
    </div>
  );
}
