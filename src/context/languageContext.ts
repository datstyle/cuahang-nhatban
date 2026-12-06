import { createContext } from "react";
import type { Lang } from "../types";
import type { TranslationKey } from "../language/translations";

export interface LanguageContextValue {
  language: Lang;
  setLanguage: (language: Lang) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);
