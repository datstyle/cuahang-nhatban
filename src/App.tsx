import type { ReactNode } from "react";
import { Navigate, Routes, Route, useLocation } from "react-router-dom";

import MainLayout from "./layouts/MainLayouts";
import HomePage from "./pages/main-menu/HomePage";
import ProductDetailPage from "./pages/main-menu/ProductDetailPage";
import CartPage from "./pages/main-menu/CartPage";
import NotFoundPage from "./pages/NotFoundPage";
import AboutPage from "./pages/main-menu/AboutPage";
import ContactPage from "./pages/main-menu/ContactPage";
import LoginPage from "./pages/topbar/LoginPage";
import RegisterPage from "./pages/topbar/RegisterPage";
import ProfilePage from "./pages/topbar/ProfilePage";
import SettingsPage from "./pages/topbar/SettingsPage";
import AdminLayout from "./layouts/AdminLayout";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminAddProductPage from "./pages/admin/AdminAddProductPage";
import AdminBannersPage from "./pages/admin/AdminBannersPage";
import AdminStatsPage from "./pages/admin/AdminStatsPage";
import BuyPage from "./pages/main-menu/BuyPage";
import OrdersPage from "./pages/topbar/OrdersPage";
import useAuth from "./types/useAuth";
import ProductListPage from "./pages/main-menu/ProductListPage";


function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();

  if (user) return children;

  return (
    <Navigate
      to="/login"
      replace
      state={{ from: `${location.pathname}${location.search}${location.hash}` }}
    />
  );
}

function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOrdersPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="products/new" element={<AdminAddProductPage />} />
        <Route path="banners" element={<AdminBannersPage />} />
        <Route path="stats" element={<AdminStatsPage />} />
      </Route>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<BuyPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="cart" element={<RequireAuth><CartPage /></RequireAuth>} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="feedback" element={<ContactPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="product-list" element={<ProductListPage />} />
        <Route path="products" element={<BuyPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
      </Route>
    </Routes>
  );
}

export default App;
