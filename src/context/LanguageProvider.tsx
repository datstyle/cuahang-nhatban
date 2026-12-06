import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { LanguageContext } from "./languageContext";
import { translations } from "../language/translations";
import type { TranslationKey } from "../language/translations";
import type { Lang } from "../types";

const STORAGE_KEY = "japan-shop-language";
const LANGUAGES: Lang[] = ["vi", "en", "ja"];

const loadLanguage = (): Lang => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.find((language) => language === saved) ?? "vi";
  } catch {
    return "vi";
  }
};

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Lang>(loadLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((nextLanguage: Lang) => {
    setLanguageState(nextLanguage);

    try {
      localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch {
      return;
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      let message = translations[language][key];

      for (const [name, value] of Object.entries(params ?? {})) {
        message = message.replaceAll(`{${name}}`, String(value));
      }

      return message;
    },
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
