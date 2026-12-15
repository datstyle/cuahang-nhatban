import type { Category, Product } from "../types";

export function isStorefrontProduct(product: Product): boolean {
  return product.status !== "pending" && product.status !== "hidden";
}

export function getProductCategoryLocation(category: Category) {
  const { id, name } = category;

  return {
    pathname: "/",
    search: `?category=${encodeURIComponent(id)}&categoryName=${encodeURIComponent(name)}`,
    hash: "#products",
  };
}
