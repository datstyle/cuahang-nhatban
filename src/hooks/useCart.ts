import { useContext } from "react";
import { CartContext } from "../context/cartContext";

export default function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart phải dùng bên trong CartProvider");
  return ctx;
}