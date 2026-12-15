import type { Category, Lang, Product } from "../types";

export function getCategoryName(category: Category, lang: Lang): string {
  switch (lang) {
    case "en":
      return category.nameEn || category.name;
    case "ja":
      return category.nameJa || category.name;
    default:
      return category.name;
  }
}

export function getCategoryLabel(
  name: string,
  categories: readonly Category[],
  lang: Lang,
): string {
  const category = categories.find(
    (category) => category.name === name || category.id === name,
  );

  return category ? getCategoryName(category, lang) : name;
}

const priceFormatters = {
  vi: new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }),
  en: new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }),
  ja: new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
  }),
};

const VND_PER_USD = 27_000;
const VND_PER_JPY = 179;

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString("vi-VN")} ₫`;
}

export function convertVndPrice(amount: number) {
  return {
    usd: Math.round((amount / VND_PER_USD) * 100) / 100,
    jpy: Math.round(amount / VND_PER_JPY),
  };
}

export function formatPriceByLanguage(
  amountVnd: number,
  lang: Lang,
): string {
  const converted = convertVndPrice(amountVnd);

  const amount =
    lang === "vi"
      ? amountVnd
      : lang === "en"
        ? converted.usd
        : converted.jpy;

  return priceFormatters[lang].format(amount);
}

export function getProductPrice(product: Product): number {
  const discountedPrice = product.discountedPrice;

  if (
    typeof discountedPrice === "number" &&
    Number.isFinite(discountedPrice) &&
    discountedPrice > 0 &&
    discountedPrice < product.price
  ) {
    return discountedPrice;
  }

  return product.price;
}

export function getDiscountPercent(product: Product): number {
  if (product.price <= 0) return 0;

  const currentPrice = getProductPrice(product);

  return Math.round(
    ((product.price - currentPrice) / product.price) * 100,
  );
}

export function getProductDisplay(product: Product, lang: Lang) {
  const translations = {
    vi: {
      name: product.name,
      description: product.description,
    },
    en: {
      name: product.nameEn,
      description: product.descriptionEn,
    },
    ja: {
      name: product.nameJa,
      description: product.descriptionJa,
    },
  };

  const { name, description } = translations[lang];

  const currentPrice = getProductPrice(product);
  const isDiscounted = currentPrice < product.price;
  const converted = convertVndPrice(product.price);

  const originalPrice =
    lang === "vi"
      ? product.price
      : lang === "en"
        ? product.priceUsd ?? converted.usd
        : product.priceJpy ?? converted.jpy;

  const formattedOriginalPrice =
    priceFormatters[lang].format(originalPrice);

  return {
    name: name || product.name,
    description: description || product.description,

    price: isDiscounted
      ? formatPriceByLanguage(currentPrice, lang)
      : formattedOriginalPrice,

    originalPrice: formattedOriginalPrice,

    isDiscounted,

    discountPercent: getDiscountPercent(product),
  };
}
