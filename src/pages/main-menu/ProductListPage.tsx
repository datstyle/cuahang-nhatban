import { useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";

import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import useLanguage from "../../hooks/useLanguage";
import useProductCatalog from "../../hooks/useProductCatalog";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import { getCategoryLabel, getProductDisplay } from "../../utils/localize";
import { normalizeSearch } from "../../utils/normalizeSearch";
import { isStorefrontProduct } from "../../utils/productCatalog";

import "../../css/ProductList.css";

interface ProductCardImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
}

function ProductCardImage({ src, alt, fallbackLabel }: ProductCardImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className="product-card-image-placeholder d-flex align-items-center justify-content-center bg-light text-secondary"
        role="img"
        aria-label={fallbackLabel}
      >
        <i className="bi bi-image fs-1" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      className="card-img-top product-card-image"
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
}

export default function ProductListPage() {
  const { language, categories } = useOutletContext<StorefrontContext>();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const { products, status, retry } = useProductCatalog();

  const searchTerm = searchParams.get("search")?.trim() ?? "";
  const lowercaseSearchTerm = searchTerm.toLocaleLowerCase();
  const normalizedSearchTerm = normalizeSearch(searchTerm);
  const selectedCategoryId =
    searchParams.get("category")?.trim().toLowerCase() ?? "";
  const selectedCategoryName =
    searchParams.get("categoryName")?.trim().toLowerCase() ?? "";

  const filteredProducts = products.filter((product) => {
    if (!isStorefrontProduct(product)) return false;

    const productCategory = product.category.trim().toLowerCase();
    const matchesCategory =
      !selectedCategoryId ||
      productCategory === selectedCategoryId ||
      productCategory === selectedCategoryName;

    if (!matchesCategory || !searchTerm) return matchesCategory;

    const category = categories.find((item) =>
      [item.id, item.name, item.nameEn, item.nameJa].some(
        (value) =>
          value?.trim().toLowerCase() === productCategory,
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

    return searchFields.some(
      (value) =>
        value &&
        (value.toLocaleLowerCase().includes(lowercaseSearchTerm) ||
          normalizeSearch(value).includes(normalizedSearchTerm)),
    );
  });

  const hasFilters = Boolean(searchTerm || selectedCategoryId);

  return (
    <section className="container py-4" id="products">
      <h2 className="h3 mb-4">{t("products.title")}</h2>

      {status === "error" && (
        <ErrorMessage
          message={t("products.loadError")}
          onRetry={retry}
        />
      )}

      {status === "ready" && filteredProducts.length === 0 && (
        <EmptyState
          message={
            hasFilters ? t("products.noMatch") : t("products.none")
          }
        >
          {hasFilters && (
            <Link to="/#products" className="btn btn-outline-danger btn-sm">
              {t("products.seeAll")}
            </Link>
          )}
        </EmptyState>
      )}

      {status === "ready" && filteredProducts.length > 0 && (
        <div className="row g-3 product-grid">
          {filteredProducts.map((product) => {
            const display = getProductDisplay(product, language);

            return (
              <div
                className="col-6 col-sm-4 col-lg-3 col-xl-2"
                key={product.id}
              >
                <article
                  className="card h-100 shadow-sm product-card sound-hover-card"
                  data-sound-hover="true"
                >
                  <ProductCardImage
                    src={product.image}
                    alt={display.name}
                    fallbackLabel={t("products.noImage")}
                  />

                  <div className="card-body d-flex flex-column">
                    <span className="small text-secondary product-card-category">
                      {getCategoryLabel(
                        product.category,
                        categories,
                        language,
                      )}
                    </span>

                    <h3 className="h6 mt-2 product-card-title">
                      {display.name}
                    </h3>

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
                      {t("common.viewDetail")}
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
