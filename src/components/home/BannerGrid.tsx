import useLanguage from "../../hooks/useLanguage";
import type { BannerCardData } from "../../types";
import BannerSlot from "./BannerSlot";

interface BannerGridProps {
  banners: BannerCardData[];
}

export default function BannerGrid({ banners }: BannerGridProps) {
  const { t } = useLanguage();

  return (
    <section className="home-banners" aria-label={t("home.banners")}>
      {banners.map((card) => (
        <article key={card.id} className="banner-card">
          <h3 className="banner-card-title">{card.title}</h3>
          <div className="banner-card-slots">
            {card.slots.map((slot) => (
              <BannerSlot key={slot.id} slot={slot} label={card.title} />
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}