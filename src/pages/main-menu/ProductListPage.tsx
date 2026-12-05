import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import type { Product } from "../../types";
import { ProductService } from "../../services/productService";
import { getCategoryLabel, getProductDisplay } from "../../utils/localize";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import useLanguage from "../../hooks/useLanguage";
import type { TranslationKey } from "../../i18n/translations";
import "../../css/ProductList.css";

const normalizeSearchText = (value: string) =>
  value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

export default function ProductListPage() {
  const {
    language,
    categories,
  } = useOutletContext<StorefrontContext>();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();
  const searchTerm = searchParams.get("search")?.trim() ?? "";
  const normalizedSearchTerm = normalizeSearchText(searchTerm);
  const selectedCategoryId = searchParams.get("category")?.trim().toLowerCase() ?? "";
  const selectedCategoryName = searchParams.get("categoryName")?.trim().toLowerCase() ?? "";
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<TranslationKey | "">("");
  const [reloadKey, setReloadKey] = useState(0);
  const filteredProducts = products.filter((product) => {
    const category = categories.find((item) =>
      [item.id, item.name, item.nameEn, item.nameJa].some(
        (value) => value?.trim().toLocaleLowerCase() === product.category.trim().toLocaleLowerCase(),
      ),
    );
    const searchFields = [
      product.name,
      product.nameEn,
      product.nameJa,
      product.description,
      product.descriptionEn,
      product.descriptionJa,
      product.category,
      category?.name,
      category?.nameEn,
      category?.nameJa,
      getCategoryLabel(product.category, categories, language),
    ];
    const matchesSearch = !searchTerm || searchFields.some((value) => {
      if (!value) return false;

      return (
        value.toLocaleLowerCase().includes(searchTerm.toLocaleLowerCase()) ||
        normalizeSearchText(value).includes(normalizedSearchTerm)
      );
    });

    return (
      product.status !== "pending" &&
      product.status !== "hidden" &&
      matchesSearch &&
      (!selectedCategoryId ||
        product.category.trim().toLowerCase() === selectedCategoryId ||
        product.category.trim().toLowerCase() === selectedCategoryName)
    );
  });

  useEffect(() => {
    let isActive = true;

    const loadProducts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await ProductService.getAll();
        if (isActive) setProducts(Array.isArray(data) ? data : []);
      } catch {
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

      {isLoading && <Loading message={t("products.loading")} />}

      {!isLoading && error && (
        <ErrorMessage message={t(error)} onRetry={() => setReloadKey((key) => key + 1)} />
      )}

      {!isLoading && !error && filteredProducts.length === 0 && (
        <EmptyState
          message={
            searchTerm || selectedCategoryId ? t("products.noMatch") : t("products.none")
          }
        >
          {(searchTerm || selectedCategoryId) && (
            <Link to="/#products" className="btn btn-outline-danger btn-sm">
              {t("products.seeAll")}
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
                      aria-label={t("products.noImage")}
                    >
                      <i className="bi bi-image fs-1" aria-hidden="true" />
                    </div>
                  )}
                  <div className="card-body d-flex flex-column">
                    <span className="small text-secondary product-card-category">
                      {getCategoryLabel(product.category, categories, language)}
                    </span>
                    <h2 className="h6 mt-2 product-card-title">{display.name}</h2>
                    
                    <div className="product-card-price">
                      <span className="product-current-price">
                        {display.price}
                      </span>

                      {display.isDiscounted && (
                        <>
                          <span className="product-original-price">
                            {display.originalPrice}
                          </span>

                          <span className="product-discount-percent">
                            -{display.discountPercent}%
                          </span>
                        </>
                      )}
                    </div>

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
