import type { CartItem, Product } from "../types";

const STORAGE_KEY = "japan-shop-cart";

const loadItems = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const items: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? (items as CartItem[]) : [];
  } catch {
    return [];
  }
};

const saveItems = (items: CartItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    return;
  }
};

export const cartService = {
  getItems: loadItems,

  addItem: (
    product: Product,
    quantity = 1,
    shippingMethod: CartItem["shippingMethod"] = "standard",
  ): CartItem[] => {
    const items = loadItems();
    const existing = items.find((item) => item.product.id === product.id);
    const maxQuantity = Math.max(0, product.stock);

    if (maxQuantity === 0) return items;

    const nextItems = existing
      ? items.map((item) =>
          item.product.id === product.id
            ? {
                product,
                quantity: Math.min(maxQuantity, item.quantity + quantity),
                shippingMethod,
              }
            : item,
        )
      : [...items, { product, quantity: Math.min(maxQuantity, quantity), shippingMethod }];

    saveItems(nextItems);
    return nextItems;
  },

  setQuantity: (productId: string, quantity: number): CartItem[] => {
    const nextItems = loadItems().map((item) =>
      item.product.id === productId
        ? {
            ...item,
            quantity: Math.max(1, Math.min(item.product.stock, quantity)),
          }
        : item,
    );

    saveItems(nextItems);
    return nextItems;
  },

  setShippingMethod: (
    productId: string,
    shippingMethod: NonNullable<CartItem["shippingMethod"]>,
  ): CartItem[] => {
    const nextItems = loadItems().map((item) =>
      item.product.id === productId ? { ...item, shippingMethod } : item,
    );

    saveItems(nextItems);
    return nextItems;
  },

  removeItem: (productId: string): CartItem[] => {
    const nextItems = loadItems().filter((item) => item.product.id !== productId);
    saveItems(nextItems);
    return nextItems;
  },

  removeItems: (productIds: string[]): CartItem[] => {
    const ids = new Set(productIds);
    const nextItems = loadItems().filter((item) => !ids.has(item.product.id));
    saveItems(nextItems);
    return nextItems;
  },
};
