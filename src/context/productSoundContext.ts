import { createContext, useContext } from "react";
import type { ProductSoundSettings } from "../types";

interface ProductSoundContextValue {
  updateSettings: (settings: ProductSoundSettings) => void;
}

export const ProductSoundContext = createContext<ProductSoundContextValue | null>(null);

export function useProductSound() {
  const context = useContext(ProductSoundContext);
  if (!context) {
    throw new Error("useProductSound phải được dùng bên trong ProductSoundProvider");
  }

  return context;
}
