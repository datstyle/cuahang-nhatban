import { NavLink } from "react-router-dom";
import useLanguage from "../../hooks/useLanguage";
import type { TranslationKey } from "../../i18n/translations";

interface SidebarItem {
  labelKey: TranslationKey;
  icon: string;
  to: string;
}

const menuItems: SidebarItem[] = [
  { labelKey: "nav.home", icon: "bi-house", to: "/" },
  { labelKey: "nav.buy", icon: "bi-bag", to: "/products" },
  { labelKey: "nav.cart", icon: "bi-box-seam", to: "/cart" },
  { labelKey: "nav.about", icon: "bi-person-vcard", to: "/about" },
  { labelKey: "nav.news", icon: "bi-globe-asia-australia", to: "/news" },
  { labelKey: "nav.feedback", icon: "bi-exclamation-circle", to: "/contact" },
];

export default function Sidebar() {
  const { t } = useLanguage();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        Japan
        <br />
        Shop
      </div>

      {menuItems.map(({ labelKey, icon, to }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          data-sound-hover="true"
          data-sound-click="true"
          className={({ isActive }) => `side-item${isActive ? " active" : ""}`}
        >
          <i className={`bi ${icon}`} aria-hidden="true" />
          <span>{t(labelKey)}</span>
        </NavLink>
      ))}
    </aside>
  );
}
