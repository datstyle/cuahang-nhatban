import { useEffect } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import { getCategoryName } from "../../utils/localize";
import ProductListPage from "./ProductListPage";
import useLanguage from "../../hooks/useLanguage";

export default function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { language, categories, categoryError } = useOutletContext<StorefrontContext>();
  const { t } = useLanguage();

  useEffect(() => {
  if (location.hash === "#products") {
      document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash, location.search]);

  return (
    <>
      <section className="container pb-2" id="categories">
        <h2 className="h5 mb-3">{t("home.categories")}</h2>
        {categoryError ? (
          <p className="small text-secondary">{categoryError}</p>
        ) : categories.length > 0 ? (
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => navigate({ pathname: "/", hash: "#products" })}
            >
              {t("home.all")}
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className="btn btn-outline-secondary"
                onClick={() =>
                  navigate({
                    pathname: "/",
                    search: `?category=${encodeURIComponent(category.id)}&categoryName=${encodeURIComponent(category.name)}`,
                    hash: "#products",
                  })
                }
              >
                {getCategoryName(category, language)}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <ProductListPage />
    </>
  );
}
