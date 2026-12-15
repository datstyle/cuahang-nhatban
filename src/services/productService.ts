import api from "./api";
import type { Product, ProductFromData } from "../types";
import { uploadProductImages } from "./imageHostingService";

const productUrl = "/products";
const PRODUCT_STATUS_OVERRIDES_KEY = "japan-shop-product-status";

type ProductStatus = NonNullable<Product["status"]>;

interface ProductStatusUpdateResult {
    product: Product;
    localOnly: boolean;
}

const loadStatusOverrides = (): Record<string, ProductStatus> => {
    try {
        const raw = localStorage.getItem(PRODUCT_STATUS_OVERRIDES_KEY);
        return raw ? JSON.parse(raw) as Record<string, ProductStatus> : {};
    } catch {
        return {};
    }
};

const saveStatusOverride = (id: string, status: ProductStatus): boolean => {
    try {
        const overrides = loadStatusOverrides();
        overrides[id] = status;
        localStorage.setItem(PRODUCT_STATUS_OVERRIDES_KEY, JSON.stringify(overrides));
        return true;
    } catch {
        return false;
    }
};

const removeStatusOverride = (id: string): void => {
    try {
        const overrides = loadStatusOverrides();
        delete overrides[id];
        localStorage.setItem(PRODUCT_STATUS_OVERRIDES_KEY, JSON.stringify(overrides));
    } catch {
        return;
    }
};

const applyStatusOverride = (
    product: Product,
    overrides = loadStatusOverrides(),
): Product => {
    const status = overrides[product.id];
    return status ? { ...product, status } : product;
};

export const ProductService = {
    getAll: async (signal?: AbortSignal): Promise<Product[]> => {
        const { data } = await api.get<Product[]>(productUrl, { signal });
        const overrides = loadStatusOverrides();
        return data.map((product) => applyStatusOverride(product, overrides));
    },
    getById: async (id: string): Promise<Product> => {
        const { data } = await api.get<Product>(`${productUrl}/${id}`);
        return applyStatusOverride(data);
    },
    create: async (product: ProductFromData): Promise<Product> => {
        const hostedProduct = await uploadProductImages(product);
        const { data } = await api.post<Product>(productUrl, hostedProduct, { timeout: 30000 });
        if (product.status && data.status !== product.status) {
            saveStatusOverride(data.id, product.status);
            return { ...data, status: product.status };
        }
        return data;
    },
    update: async (id: string, updates: Partial<Product>): Promise<Product> => {
        const hostedUpdates = await uploadProductImages(updates);
        const { data } = await api.patch<Product>(`${productUrl}/${id}`, hostedUpdates, { timeout: 30000 });
        return data;
    },
    updateStock: async (id: string, stock: number): Promise<Product> => {
        const { data } = await api.patch<Product>(
            `${productUrl}/${id}`,
            { stock },
            { timeout: 30000 },
        );
        return data;
    },
    replace: async (product: Product): Promise<Product> => {
        const hostedProduct = await uploadProductImages(product);
        const { data } = await api.put<Product>(
            `${productUrl}/${product.id}`,
            hostedProduct,
            { timeout: 30000 },
        );
        return data;
    },
    remove: async (id: string): Promise<void> => {
        await api.delete(`${productUrl}/${id}`, { timeout: 30000 });
        removeStatusOverride(id);
    },
    updateStatus: async (
        product: Product,
        status: ProductStatus,
    ): Promise<ProductStatusUpdateResult> => {
        const response = await api.patch<Product>(
            `${productUrl}/${product.id}`,
            { status },
            { timeout: 30000 },
        ).catch(() => null);
        const data = response?.data;

        if (data?.status === status) {
            removeStatusOverride(product.id);
            return {
                product: { ...product, ...data, status },
                localOnly: false,
            };
        }

        return {
            product: { ...product, status },
            localOnly: saveStatusOverride(product.id, status),
        };
    },
};
