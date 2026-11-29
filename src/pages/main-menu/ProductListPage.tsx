import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import type { Product } from "../../types";
import { ProductService } from "../../services/productService";
import { getCategoryLabel, getProductDisplay } from "../../utils/localize";
import "../../css/ProductList.css";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import useLanguage from "../../hooks/useLanguage";
import type { TranslationKey } from "../../i18n/translations";

export default function ProductListPage() {
  const {
    language,
    categories,
  } = useOutletContext<StorefrontContext>();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search")?.trim().toLowerCase() ?? "";
  const selectedCategoryId = searchParams.get("category")?.trim().toLowerCase() ?? "";
  const selectedCategoryName = searchParams.get("categoryName")?.trim().toLowerCase() ?? "";
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<TranslationKey | "">("");
  const [reloadKey, setReloadKey] = useState(0);
  const filteredProducts = products.filter((product) =>
    (!searchTerm || [product.name, product.nameEn, product.nameJa].some(
      (name) => name?.toLowerCase().includes(searchTerm),
    )) &&
    (!selectedCategoryId ||
      product.category.trim().toLowerCase() === selectedCategoryId ||
      product.category.trim().toLowerCase() === selectedCategoryName),
  );
  const { t } = useLanguage();
  
  useEffect(() => {
    let isActive = true;

    const loadProducts = async () => {
      setIsLoading(true);
      setError("");
      
      try {
        const data = await ProductService.getAll();
        if (isActive) setProducts(Array.isArray(data) ? data : []);
      } catch (requestError) {
        console.error(requestError);
        if (isActive) setError("products.loadError");
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void loadProducts();

    return () => {
      isActive = false;
    };
  }, [reloadKey]);

  return (
    <section className="container py-4" id="products">
      <h2 className="h3 mb-4">{t("products.title")}</h2>

      {isLoading && <Loading message="Đang tải sản phẩm..." />}

      {!isLoading && error && (
        <ErrorMessage message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      )}

      {!isLoading && !error && filteredProducts.length === 0 && (
        <EmptyState
          message={
            searchTerm || selectedCategoryId
              ? "Không tìm thấy sản phẩm phù hợp."
              : "Chưa có sản phẩm nào."
          }
        >
          {(searchTerm || selectedCategoryId) && (
            <Link to="/#products" className="btn btn-outline-danger btn-sm">
              Xem tất cả sản phẩm
            </Link>
          )}
        </EmptyState>
      )}

      {!isLoading && !error && filteredProducts.length > 0 && (
        <div className="row g-3 product-grid">
          {filteredProducts.map((product) => {
            const display = getProductDisplay(product, language);
            return (
              <div className="col-6 col-sm-4 col-lg-3 col-xl-2" key={product.id}>
                <article
                  className="card h-100 shadow-sm product-card sound-hover-card"
                  data-sound-hover="true"
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      className="card-img-top product-card-image"
                      alt={display.name}
                    />
                  ) : (
                    <div
                      className="product-card-image-placeholder d-flex align-items-center justify-content-center bg-light text-secondary"
                      aria-label="Chưa có ảnh sản phẩm"
                    >
                      <i className="bi bi-image fs-1" aria-hidden="true" />
                    </div>
                  )}
                  <div className="card-body d-flex flex-column">
                    <span className="small text-secondary product-card-category">
                      {getCategoryLabel(product.category, categories, language)}
                    </span>
                    <h3 className="h6 mt-2 product-card-title">{display.name}</h3>
                    <p className="fw-bold text-danger product-card-price">
                      {display.price}
                    </p>
                    <Link
                      className="btn btn-outline-danger mt-auto product-card-link"
                      to={`/products/${product.id}`}
                      data-sound-click="true"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
