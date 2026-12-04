import { HOME_MEDIA_VERSION, homeMediaDefaults } from "../data/homeMediaDefaults";
import type { HomeMedia } from "../types";

const STORAGE_KEY = "japan-shop-home-media";

export const defaultHomeMedia = homeMediaDefaults;

interface StoredHomeMedia {
  version: number;
  media: HomeMedia;
}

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
        card.slots.length > 0 &&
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
  // Bản chỉnh sửa trên máy này (nếu còn hợp lệ), nếu không thì dùng mặc định trong code
  get(): HomeMedia {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultHomeMedia;

      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== "object" || parsed === null) return defaultHomeMedia;

      const stored = parsed as Partial<StoredHomeMedia>;
      if (stored.version !== HOME_MEDIA_VERSION || !isHomeMedia(stored.media)) {
        return defaultHomeMedia;
      }

      return stored.media;
    } catch {
      return defaultHomeMedia;
    }
  },

  // Lưu bản chỉnh sửa, chỉ có tác dụng trên trình duyệt này
  save(media: HomeMedia): boolean {
    try {
      const stored: StoredHomeMedia = { version: HOME_MEDIA_VERSION, media };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      return true;
    } catch {
      return false;
    }
  },

  reset(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // trình duyệt chặn bộ nhớ: bỏ qua
    }
  },

  async saveAsDefault(media: HomeMedia): Promise<void> {
    let response: Response;

    try {
      response = await fetch("/api/home-defaults", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(media),
      });
    } catch {
      throw new Error("Không kết nối được máy chủ. Hãy chạy bằng npm run dev.");
    }

    if (!response.ok) {
      throw new Error(`Không ghi được mặc định (mã lỗi ${response.status}).`);
    }
  },
};