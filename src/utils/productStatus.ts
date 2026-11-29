import type { Product } from "../types";

export type ProductStatus = NonNullable<Product["status"]>;

// Sản phẩm không có status thì mặc định là "visible"; tồn kho là chiều riêng.
export const getStatus = (product: Product): ProductStatus =>
  product.status ?? "visible";