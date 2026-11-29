import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import useLanguage from "../../hooks/useLanguage";

export default function SearchBox() {
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const searchTerm = keyword.trim();
    navigate({
      pathname: "/",
      search: searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "",
      hash: "#products",
    });
    
  };
  const { t } = useLanguage();

  return (
    <form className="topbar-search" data-sound-hover="true" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder={t("search.placeholder")}
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
      />
      <button type="submit" data-sound-click="true">{t("search.button")}</button>
    </form>
  );
}
