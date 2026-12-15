import { useState } from "react";
import { normalizeSearch } from "../../utils/normalizeSearch";

interface ShopAvatarProps {
  shopName: string;
  size?: "tiny" | "small" | "large";
}

const avatarStyles = [
  { keywords: ["anime", "truyen"], imageKeywords: ["anime"], icon: "bi-stars", theme: "anime" },
  { keywords: ["nha", "vat dung", "home"], imageKeywords: ["nha", "home"], icon: "bi-house-heart", theme: "home" },
  { keywords: ["the thao", "outdoor"], icon: "bi-bicycle", theme: "outdoor" },
  { keywords: ["do choi", "toys"], icon: "bi-controller", theme: "toys" },
  { keywords: ["thoi trang", "fashion"], icon: "bi-handbag", theme: "fashion" },
  { keywords: ["thuc pham", "food"], icon: "bi-cup-hot", theme: "food" },
  { keywords: ["lam dep", "beauty"], icon: "bi-flower1", theme: "beauty" },
  { keywords: ["van phong", "office"], icon: "bi-journal-richtext", theme: "office" },
  { keywords: ["dien tu", "electronics"], icon: "bi-cpu", theme: "electronics" },
];

function AvatarImage({ source, fallbackIcon }: { source: string; fallbackIcon: string }) {
  const [imageFailed, setImageFailed] = useState(false);

  return imageFailed ? (
    <i className={`bi ${fallbackIcon}`} />
  ) : (
    <img
      className="shop-avatar-image"
      src={source}
      alt=""
      onError={() => setImageFailed(true)}
    />
  );
}

export default function ShopAvatar({
  shopName,
  size = "small",
}: ShopAvatarProps) {
  const normalizedName = normalizeSearch(shopName);
  const imageStyle = avatarStyles.find(({ keywords, imageKeywords }) =>
    (imageKeywords ?? keywords).some((keyword) => normalizedName.includes(keyword)),
  );
  const style = avatarStyles.find(({ keywords }) =>
    keywords.some((keyword) => normalizedName.includes(keyword)),
  );
  const theme = style?.theme ?? "default";
  const fallbackIcon = style?.icon ?? "bi-shop";

  return (
    <span
      className={`shop-avatar shop-avatar-${size} shop-avatar-${theme}`}
      aria-hidden="true"
    >
      {imageStyle ? (
        <AvatarImage
          key={imageStyle.theme}
          source={`/images/shop-${imageStyle.theme}.jpg`}
          fallbackIcon={fallbackIcon}
        />
      ) : (
        <i className={`bi ${fallbackIcon}`} />
      )}
    </span>
  );
}
