import { useEffect, useState } from "react";

interface ShopAvatarProps {
  shopName: string;
  size?: "tiny" | "small" | "large";
}

const shopAvatarImages: Record<string, string> = {
  anime: "/images/shop-anime.jpg",

  nha: "/images/shop-home.jpg",
  home: "/images/shop-home.jpg",
  
  "the thao": "/images/shop-outdoor.jpg",
  outdoor: "/images/shop-outdoor.jpg",
  "do choi": "/images/shop-toys.jpg",
  toys: "/images/shop-toys.jpg",

  "thoi trang": "/images/shop-fashion.jpg",
  fashion: "/images/shop-fashion.jpg",

  "thuc pham": "/images/shop-food.jpg",
  food: "/images/shop-food.jpg",

  "lam dep": "/images/shop-beauty.jpg",
  beauty: "/images/shop-beauty.jpg",

  "van phong": "/images/shop-office.jpg",
  office: "/images/shop-office.jpg",

  "dien tu": "/images/shop-electronics.jpg",
  electronics: "/images/shop-electronics.jpg",
};

const avatarStyles = [
  { keywords: ["anime", "truyen"], icon: "bi-stars", theme: "anime" },
  { keywords: ["nha", "vat dung", "home"], icon: "bi-house-heart", theme: "home" },
  { keywords: ["the thao", "outdoor"], icon: "bi-bicycle", theme: "outdoor" },
  { keywords: ["do choi", "toys"], icon: "bi-controller", theme: "toys" },
  { keywords: ["thoi trang", "fashion"], icon: "bi-handbag", theme: "fashion" },
  { keywords: ["thuc pham", "food"], icon: "bi-cup-hot", theme: "food" },
  { keywords: ["lam dep", "beauty"], icon: "bi-flower1", theme: "beauty" },
  { keywords: ["van phong", "office"], icon: "bi-journal-richtext", theme: "office" },
  { keywords: ["dien tu", "electronics"], icon: "bi-cpu", theme: "electronics" },
];

function normalizeText(value: string) {
  return value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

export default function ShopAvatar({
  shopName,
  size = "small",
}: ShopAvatarProps) {
  const normalizedName = normalizeText(shopName);
  const imageEntry = Object.entries(shopAvatarImages).find(([keyword]) =>
    normalizedName.includes(normalizeText(keyword)),
  );
  const imageUrl = imageEntry?.[1];
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  const style = avatarStyles.find(({ keywords }) =>
    keywords.some((keyword) => normalizedName.includes(keyword)),
  );
  const theme = style?.theme ?? "default";

  return (
    <span
      className={`shop-avatar shop-avatar-${size} shop-avatar-${theme}`}
      aria-hidden="true"
    >
      {imageUrl && !imageFailed ? (
        <img
          className="shop-avatar-image"
          src={imageUrl}
          alt=""
          onError={() => setImageFailed(true)}
        />
      ) : (
        <i className={`bi ${style?.icon ?? "bi-shop"}`} />
      )}
    </span>
  );
}
