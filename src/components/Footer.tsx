import { Link } from "react-router-dom";
import "../css/Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-grid">
          <section className="site-footer-brand-block">
            <Link to="/" className="site-footer-brand">
              Japan Shop
            </Link>
            <p>Sản phẩm Nhật Bản được tuyển chọn, giao hàng thuận tiện.</p>
          </section>

          <nav className="site-footer-column" aria-label="Mua sắm">
            <h2>Mua sắm</h2>
            <Link to="/products">Tất cả sản phẩm</Link>
            <Link to="/cart">Giỏ hàng</Link>
            <Link to="/orders">Đơn hàng của tôi</Link>
          </nav>

          <nav className="site-footer-column" aria-label="Thông tin">
            <h2>Thông tin</h2>
            <Link to="/about">Giới thiệu</Link>
            <Link to="/feedback">Phản hồi</Link>
          </nav>

          <section className="site-footer-column">
            <h2>Hỗ trợ khách hàng</h2>
            <p>
              <i className="bi bi-chat-dots" aria-hidden="true" />
              Gửi câu hỏi qua trang Phản hồi.
            </p>
            <p>
              <i className="bi bi-clock" aria-hidden="true" />
              Hỗ trợ mỗi ngày, 8:00–22:00.
            </p>
          </section>

          <section className="site-footer-follow">
            <h2>Theo dõi chúng tôi</h2>
            <div className="site-footer-follow-card">
              <img
                src="/images/87d5b33980c2ae8037c95f44cb91e514.jpg"
                alt=""
              />
              <div>
                <strong>JapanShop</strong>
                <span>36,67k người theo dõi</span>
              </div>
            </div>
          </section>
        </div>

        <div className="site-footer-bottom">
          <small>
            © {new Date().getFullYear()} Trần Tấn Đạt, Đinh Thành Lập, Lê Nguyễn An Trường
          </small>
        </div>
      </div>
    </footer>
  );
}
