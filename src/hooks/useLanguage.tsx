import { useContext } from "react";
import { LanguageContext } from "../context/languageContext";

export default function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage phải dùng bên trong LanguageProvider");
  return ctx;
}