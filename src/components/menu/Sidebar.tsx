import { NavLink } from "react-router-dom";
import useLanguage from "../../hooks/useLanguage";

interface SidebarItem {
  label: string;
  icon: string;
  to: string;
}

const menuItems: SidebarItem[] = [
  { label: "Trang chủ", icon: "bi-house", to: "/" },
  { label: "Mua hàng", icon: "bi-bag", to: "/products" },
  { label: "Giỏ hàng", icon: "bi-box-seam", to: "/cart" },
  { label: "Giới thiệu", icon: "bi-person-vcard", to: "/about" },
  { label: "Tin tức", icon: "bi-globe-asia-australia", to: "/news" },
  { label: "Phản hồi", icon: "bi-exclamation-circle", to: "/contact" },
];

export default function Sidebar() {
  const { t } = useLanguage();
  const menuLabels: Record<string, Parameters<typeof t>[0]> = {
    "/": "nav.home",
    "/products": "nav.buy",
    "/cart": "nav.cart",
    "/about": "nav.about",
    "/news": "nav.news",
    "/contact": "nav.feedback",
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        Japan
        <br />
        Shop
      </div>

      {menuItems.map(({ icon, to }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          data-sound-hover="true"
          data-sound-click="true"
          className={({ isActive }) => `side-item${isActive ? " active" : ""}`}
        >
          <i className={`bi ${icon}`} aria-hidden="true" />
          <span>{t(menuLabels[to])}</span>
        </NavLink>
      ))}
    </aside>
  );
}
