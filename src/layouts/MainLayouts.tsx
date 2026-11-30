import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Loading from "../components/Loading";
import Sidebar from "../components/menu/Sidebar";
import TopBar from "../components/menu/Topbar";
import useLanguage from "../hooks/useLanguage";
import { categoryService } from "../services/categoryService";
import type { Category, Lang } from "../types";
import Footer from "../components/Footer";
import "../css/MainLayout.css";

export interface StorefrontContext {
  language: Lang;
  categories: Category[];
  categoryError: string;
}

export default function MainLayout() {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadCategories = async () => {
      try {
        const data = await categoryService.getAll();

        if (isActive) {
          setCategories(Array.isArray(data) ? data : []);
        }
      } catch {
        if (isActive) {
          setCategoryError("Không tải được danh mục.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  if (isLoading) {
    return <Loading fullPage />;
  }

  const storefront: StorefrontContext = {
    language,
    categories,
    categoryError,
  };

  return (
    <>
      <Sidebar />
      <TopBar categories={categories} />

      <main className="main-content with-topbar">
        <Outlet context={storefront} />
        {pathname !== "/cart" && <Footer />}
      </main>
    </>
  );
}
