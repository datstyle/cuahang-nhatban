import { useEffect, useState } from "react";
import { ProductService } from "../services/productService";
import type { Product } from "../types";

type CatalogStatus = "loading" | "ready" | "error";

export default function useProductCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<CatalogStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    ProductService.getAll(signal)
      .then((data) => {
        if (signal.aborted) return;
        setProducts(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!signal.aborted) setStatus("error");
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((current) => current + 1);
  };

  return { products, status, retry };
}
