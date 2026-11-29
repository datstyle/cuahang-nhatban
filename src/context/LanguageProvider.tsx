import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { LanguageContext } from "./languageContext";
import { translations } from "../i18n/translations";
import type { TranslationKey } from "../i18n/translations";
import type { Lang } from "../types";

const STORAGE_KEY = "japan-shop-language";
const LANGUAGES: Lang[] = ["vi", "en", "ja"];

const loadLanguage = (): Lang => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.find((code) => code === saved) ?? "vi";
  } catch {
    return "vi";
  }
};

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Lang>(loadLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Lang) => {
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // bộ nhớ đầy hoặc bị chặn: vẫn đổi ngôn ngữ trong phiên này
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      let text = translations[language][key];
      if (params) {
        for (const [name, value] of Object.entries(params)) {
          text = text.replaceAll(`{${name}}`, String(value));
        }
      }
      return text;
    },
    [language],
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}