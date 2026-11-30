import { useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useClickOutside from "./useClickOutside";
import SearchBox from "./SearchBox";
import NotifyMenu from "../Notify/NotifyMenu-topbar";
import TopBarButton from "./TopBarButton";
import "../../css/Topbar.css";
import ChatMenu from "../Chat/ChatMenu";
import AccountMenu from "./AccountMenu";
import useLanguage from "../../hooks/useLanguage";
import type { Category, Lang } from "../../types";

const languageOptions: { code: Lang; label: string }[] = [
  { code: "vi", label: "Tiếng Việt" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
];

interface TopBarProps {
  categories: Category[];
}

export default function TopBar({ categories }: TopBarProps) {
  const navigate = useNavigate();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const { language, setLanguage, t } = useLanguage();

  useClickOutside(languageMenuRef, () => setIsLanguageMenuOpen(false));

  return (
    <header className="topbar">
      <SearchBox />
      <NavLink to="/cart" className="top-item" data-sound-hover="true" data-sound-click="true">
        <i className="bi bi-cart" />
        <span>{t("nav.cart")}</span>
      </NavLink>
      
      <NotifyMenu />
      <ChatMenu categories = {categories} />

      <div className="language-menu" ref={languageMenuRef}>
        <button
          type="button"
          className={`top-item${isLanguageMenuOpen ? " active" : ""}`}
          data-sound-hover="true"
          data-sound-click="true"
          aria-expanded={isLanguageMenuOpen}
          onClick={() => setIsLanguageMenuOpen((isOpen) => !isOpen)}
        >
          <i className="bi bi-translate" />
          <span>{languageOptions.find((option) => option.code === language)?.label}</span>
          <i className="bi bi-chevron-down language-chevron" />
        </button>

        {isLanguageMenuOpen && (
          <div className="language-dropdown">
            {languageOptions.map((option) => (
              <button
                key={option.code}
                type="button"
                className={language === option.code ? "selected" : ""}
                data-sound-hover="true"
                data-sound-click="true"
                onClick={() => {
                  setLanguage(option.code);
                  setIsLanguageMenuOpen(false);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <TopBarButton
        icon="bi-gear"
        label={t("nav.settings")}
        onClick={() => navigate("/settings")}
      />
      <AccountMenu />
    </header>
  );
}
