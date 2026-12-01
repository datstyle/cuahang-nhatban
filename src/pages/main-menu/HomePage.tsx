import { useEffect, useState } from "react";
import { useLocation, useNavigate, useOutletContext, useSearchParams } from "react-router-dom";
import BannerGrid from "../../components/home/BannerGrid";
import CategoryPanel from "../../components/home/CategoryPanel";
import VideoPanel from "../../components/home/VideoPanel";
import type { StorefrontContext } from "../../layouts/MainLayouts";
import { homeMediaService } from "../../services/homeMediaService";
import { categoryLink, PRODUCTS_LINK } from "../../utils/links";
import ProductListPage from "./ProductListPage";
import "../../css/Home.css";

export default function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language, categories, categoryError } = useOutletContext<StorefrontContext>();
  const [media] = useState(() => homeMediaService.get());

  useEffect(() => {
    if (location.hash === "#products") {
      document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash, location.search]);

  return (
    <>
      <section className="home-hero">
        <div className="home-hero-grid">
          <CategoryPanel
            categories={categories}
            error={categoryError}
            language={language}
            activeId={searchParams.get("category") ?? ""}
            onSelect={(category) => navigate(category ? categoryLink(category) : PRODUCTS_LINK)}
          />
          <BannerGrid banners={media.banners} />
          <VideoPanel src={media.videoSrc} />
        </div>
      </section>

      <ProductListPage />
    </>
  );
}
