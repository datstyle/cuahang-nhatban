import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import type { Product } from "../../types";
import { ProductService } from "../../services/productService";
import { getCategoryLabel, getProductDisplay } from "../../utils/localize";
import useCart from "../../hooks/useCart";
import useToast from "../../types/useToast";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import useLanguage from "../../hooks/useLanguage";
import type { TranslationKey } from "../../i18n/translations";

export default function ProductDetailPage() {
  const { language, categories } = useOutletContext<StorefrontContext>();
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<TranslationKey | "">("");
  const [reloadKey, setReloadKey] = useState(0);
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { t } = useLanguage();
  

  useEffect(() => {
    let isActive = true;

    const loadProduct = async () => {
      if (!id) {
        setError("detail.idMissing");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");
      setProduct(null);

      try {
        const data = await ProductService.getById(id);
        if (isActive) setProduct(data);
      } catch (requestError) {
        if (!isActive) return;

        if (isAxiosError(requestError) && requestError.response?.status === 404) {
          setError("detail.notFound");
        } else {
          setError("detail.loadError");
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

  const display = product && getProductDisplay(product, language);

  return (
    <section className="container py-4">
      <Link to="/" className="btn btn-link px-0 mb-3">{t("detail.back")}</Link>

      {isLoading && <Loading message={t("detail.loading")} />}

      {!isLoading && error && (
        <ErrorMessage
          message={t(error)}
          onRetry={id ? () => setReloadKey((key) => key + 1) : undefined}
        />
      )}

      {!isLoading && !error && product && display && (
        <article className="row g-4 align-items-start">
          <div className="col-12 col-md-6">
            {product.image ? (
              <img
                src={product.image}
                alt={display.name}
                className="img-fluid rounded border w-100"
                style={{ maxHeight: 480, objectFit: "contain" }}
              />
            ) : (
              <div className="d-flex align-items-center justify-content-center rounded bg-light text-secondary" style={{ minHeight: 320 }}>
                <i className="bi bi-image fs-1" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="col-12 col-md-6">
            <span className="text-secondary">
              {getCategoryLabel(product.category, categories, language)}
            </span>
            <h1 className="h3 mt-2">{display.name}</h1>
            <p className="fs-4 fw-bold text-danger">{display.price}</p>
            <p>{display.description || t("detail.noDescription")}</p>
            <p className="text-secondary">
              {t("detail.status")}:{" "}
              {product.stock > 0
                ? t("detail.inStock", { count: product.stock })
                : t("detail.outOfStock")}
            </p>
            
            <button
              type="button"
              className="btn btn-danger"
              disabled={product.stock <= 0}
              data-sound-click="true"
              onClick={() => {
                addItem(product);
                showToast(t("detail.added"));
              }}
            >
              <i className="bi bi-cart-plus" /> {t("detail.addToCart")}
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
