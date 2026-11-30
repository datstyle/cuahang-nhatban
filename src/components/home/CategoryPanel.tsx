import useLanguage from "../../hooks/useLanguage";
import { getCategoryName } from "../../utils/localize";
import type { Category, Lang } from "../../types";

interface CategoryPanelProps {
  categories: Category[];
  error: string;
  language: Lang;
  activeId: string;
  onSelect: (category: Category | null) => void;
}

export default function CategoryPanel({
  categories,
  error,
  language,
  activeId,
  onSelect,
}: CategoryPanelProps) {
  const { t } = useLanguage();

  return (
    <nav className="category-panel" aria-label={t("home.categoryList")}>
      <h2 className="category-panel-title">{t("home.categoryList")}</h2>

      {error && <p className="small text-secondary m-0">{error}</p>}

      {!error && categories.length > 0 && (
        <ul className="category-list">
          <li>
            <button
              type="button"
              className={`category-item${activeId === "" ? " active" : ""}`}
              data-sound-hover="true"
              data-sound-click="true"
              onClick={() => onSelect(null)}
            >
              <i className="bi bi-grid" aria-hidden="true" />
              <span>{t("home.all")}</span>
            </button>
          </li>

          {categories.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                className={`category-item${activeId === category.id ? " active" : ""}`}
                data-sound-hover="true"
                data-sound-click="true"
                onClick={() => onSelect(category)}
              >
                <i className={`bi ${category.icon ?? "bi-tag"}`} aria-hidden="true" />
                <span>{getCategoryName(category, language)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}