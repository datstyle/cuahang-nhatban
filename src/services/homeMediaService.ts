import type { BannerCardData, BannerSlotData, HomeMedia } from "../types";

const STORAGE_KEY = "japan-shop-home-media";
const SLOTS_PER_CARD = 1;

const createSlot = (id: string): BannerSlotData => ({
  id,
  images: [],
  link: "/#products",
});

const createCard = (id: string, title: string): BannerCardData => ({
  id,
  title,
  slots: [createSlot(`${id}-a`)],
});

export const defaultHomeMedia: HomeMedia = {
  banners: [
    createCard("card-1", "Deal hot"),
    createCard("card-2", "Giảm giá đậm"),
    createCard("card-3", "Sản phẩm hot"),
    createCard("card-4", "Ưu đãi trong tuần"),
  ],
  videoSrc: "",
};

const isHomeMedia = (value: unknown): value is HomeMedia => {
  if (typeof value !== "object" || value === null) return false;

  const media = value as Partial<HomeMedia>;

  return (
    typeof media.videoSrc === "string" &&
    Array.isArray(media.banners) &&
    media.banners.length === defaultHomeMedia.banners.length &&
    media.banners.every(
      (card) =>
        typeof card?.id === "string" &&
        typeof card.title === "string" &&
        Array.isArray(card.slots) &&
        card.slots.length >= SLOTS_PER_CARD &&
        card.slots.every(
          (slot) =>
            typeof slot?.id === "string" &&
            typeof slot.link === "string" &&
            Array.isArray(slot.images),
        ),
    )
  );
};

export const homeMediaService = {
  get(): HomeMedia {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultHomeMedia;

      const parsed: unknown = JSON.parse(raw);
      if (!isHomeMedia(parsed)) return defaultHomeMedia;

      // Dữ liệu cũ có 2 ảnh mỗi banner: chỉ giữ ảnh đầu tiên
      return {
        ...parsed,
        banners: parsed.banners.map((card) => ({
          ...card,
          slots: card.slots.slice(0, SLOTS_PER_CARD),
        })),
      };
    } catch {
      return defaultHomeMedia;
    }
  },

  save(media: HomeMedia): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(media));
      return true;
    } catch {
      return false;
    }
  },
};