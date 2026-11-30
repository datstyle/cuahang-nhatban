import { useEffect, useState } from "react";
import useLanguage from "../hooks/useLanguage";
import "../css/Loading.css";

//sửa ảnh ở đây
const LOADING_IMAGE = "/images/loading.gif";

interface LoadingProps {
  message?: string;
  fullPage?: boolean;
  compact?: boolean;
  delay?: number;
}

export default function Loading({
  message,
  fullPage = false,
  compact = false,
  delay = 200,
}: LoadingProps) {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(delay <= 0);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (delay <= 0) return undefined;

    const timer = window.setTimeout(() => setVisible(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);

  if (!visible) return null;

  const card = (
    <section
      className={`loading-card${compact ? " loading-card-compact" : ""}`}
      role="status"
      aria-live="polite"
    >
      <p className="loading-title">{t("loading.title")}</p>

      {!imageFailed && (
        <img
          src={LOADING_IMAGE}
          alt=""
          className="loading-image"
          onError={() => setImageFailed(true)}
        />
      )}

      <p className="loading-message">{message ?? t("common.loading")}</p>
    </section>
  );

  return fullPage ? <div className="loading-page">{card}</div> : card;
}