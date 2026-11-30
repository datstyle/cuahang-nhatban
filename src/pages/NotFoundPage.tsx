import { useState } from "react";
import { Link } from "react-router-dom";
import useLanguage from "../hooks/useLanguage";
import "../css/NotFound.css";

//đổi ảnh ở đây
const NOT_FOUND_IMAGE = "/images/404.gif";

export default function NotFoundPage() {
  const { t } = useLanguage();
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="not-found-page">
      <section className="not-found-card">
        <h1 className="not-found-title">{t("notFound.title")}</h1>

        {!imageFailed && (
          <img
            src={NOT_FOUND_IMAGE}
            alt=""
            className="not-found-image"
            onError={() => setImageFailed(true)}
          />
        )}

        <p className="not-found-message">{t("notFound.message")}</p>

        <Link
          to="/"
          className="not-found-button"
          data-sound-hover="true"
          data-sound-click="true"
        >
          {t("notFound.home")}
        </Link>
      </section>
    </div>
  );
}