import { useState } from "react";
import type { FormEvent } from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function StorefrontNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  const closeMenu = () => setIsMenuOpen(false);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const search = keyword.trim();
    const query = search ? `?search=${encodeURIComponent(search)}` : "";

    navigate(`/product-list${query}`);
    closeMenu();
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link${isActive ? " active text-danger fw-semibold" : ""}`;

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom shadow-sm">
      <div className="container-fluid">
        <NavLink
          to="/"
          className="navbar-brand fw-bold text-danger"
          onClick={closeMenu}
        >
          Japan Shop
        </NavLink>

        <button
          type="button"
          className="navbar-toggler"
          aria-label="Mở menu điều hướng"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse${isMenuOpen ? " show" : ""}`}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink to="/" end className={navLinkClass} onClick={closeMenu}>
                Trang chủ
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/product-list"
                className={navLinkClass}
                onClick={closeMenu}
              >
                Sản phẩm
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink to="/products" className={navLinkClass} onClick={closeMenu}>
                Mua hàng
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink to="/cart" className={navLinkClass} onClick={closeMenu}>
                Giỏ hàng
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink to="/about" className={navLinkClass} onClick={closeMenu}>
                Giới thiệu
              </NavLink>
            </li>
          </ul>

          <form className="d-flex gap-2" role="search" onSubmit={handleSearch}>
            <input
              className="form-control"
              type="search"
              placeholder="Tìm sản phẩm..."
              aria-label="Tìm sản phẩm"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
            <button className="btn btn-danger text-nowrap" type="submit">
              Tìm kiếm
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}