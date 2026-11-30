export interface Product {
    id: string;
    name: string;
    price: number;
    image: string;
    category: string;
    description: string;
    stock: number;
    status?: "pending" | "visible" | "hidden";
    discountedPrice?: number;
    nameEn?: string;
    nameJa?: string;
    descriptionEn?: string;
    descriptionJa?: string;
    priceUsd?: number;
    priceJpy?: number;
    brand?: string;
    brandEn?: string;
    brandJa?: string;
    warehouse?: string | number;
    versionType?: string;
    versionTypeEn?: string;
    versionTypeJa?: string;
    origin?: string;
    originEn?: string;
    originJa?: string;
    language?: string;
    languageEn?: string;
    languageJa?: string;
    coverType?: string;
    coverTypeEn?: string;
    coverTypeJa?: string;
    publisher?: string;
    publicationYear?: number | string;
    shipsFrom?: string;
    shipsFromEn?: string;
    shipsFromJa?: string;
}

export interface Category {
    id: string;
    name: string;
    nameEn?: string;
    nameJa?: string;
    icon?: string;
}

export type Lang = "vi" | "en" | "ja";

export type ProductSoundTheme = "forza-horizon" | "gta-v" | "red-dead-redemption-2";

export interface ProductSoundSettings {
    enabled: boolean;
    theme: ProductSoundTheme;
    volume: number;
}

export interface CartItem {
    product: Product;
    quantity: number;
    shippingMethod?: "standard" | "express";
}

export interface ProductFromData {
    name: string;
    price: number;
    image: string;
    category: string;
    description: string;
    stock: number;
    status?: Product["status"];
}

export interface BannerSlotData {
    id: string;
    images: string[];
    link: string;
}

export interface BannerCardData {
    id: string;
    title: string;
    slots: BannerSlotData[];
}

export interface HomeMedia {
    banners: BannerCardData[];
    videoSrc: string;
}