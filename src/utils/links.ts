import type { Category } from "../types";

export const PRODUCTS_LINK = "/#products";

export function categoryLink(category: Category): string {
  const id = encodeURIComponent(category.id);
  const name = encodeURIComponent(category.name);
  return `/?category=${id}&categoryName=${name}#products`;
}