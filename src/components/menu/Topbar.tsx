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
import type { Category ,Lang } from "../../types";


interface TopBarProps {
  language: Lang;
  setLanguage: (language: Lang) => void;
  categories: Category[];
}

export default function TopBar({ language, setLanguage, categories }: TopBarProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const languageLabels = {
    vi: "Tiếng Việt",
    en: "English",
    ja: "日本語",
  };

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
          <span>{languageLabels[language]}</span>
          <i className="bi bi-chevron-down language-chevron" />
        </button>

        {isLanguageMenuOpen && (
          <div className="language-dropdown">
            <button
              type="button"
              className={language === "vi" ? "selected" : ""}
              data-sound-hover="true"
              data-sound-click="true"
              onClick={() => {
                setLanguage("vi");
                setIsLanguageMenuOpen(false);
              }}
            >
              Tiếng Việt
            </button>
            <button
              type="button"
              className={language === "en" ? "selected" : ""}
              data-sound-hover="true"
              data-sound-click="true"
              onClick={() => {
                setLanguage("en");
                setIsLanguageMenuOpen(false);
              }}
            >
              English
            </button>
            <button
              type="button"
              className={language === "ja" ? "selected" : ""}
              data-sound-hover="true"
              data-sound-click="true"
              onClick={() => {
                setLanguage("ja");
                setIsLanguageMenuOpen(false);
              }}
            >
              日本語
            </button>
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
