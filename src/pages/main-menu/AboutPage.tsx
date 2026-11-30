import "../../css/About.css";

interface Benefit {
  icon: string;
  title: string;
  description: string;
}

type SceneTone = "yellow" | "pink" | "sky" | "green" | "aqua" | "sand";

interface PurchaseStep {
  icon: string;
  scene: string;
  tone: SceneTone;
  title: string;
  description: string;
}

const benefits: Benefit[] = [
  {
    icon: "bi-credit-card",
    title: "Chi phí rõ ràng",
    description: "Thông tin giá và phí được hiển thị để bạn dễ theo dõi.",
  },
  {
    icon: "bi-truck",
    title: "Vận chuyển tận nơi",
    description: "Theo dõi đơn hàng trong suốt quá trình giao nhận.",
  },
  {
    icon: "bi-currency-yen",
    title: "Thanh toán thuận tiện",
    description: "Chọn phương thức thanh toán phù hợp khi đặt hàng.",
  },
  {
    icon: "bi-cart3",
    title: "Mua sắm dễ dàng",
    description: "Tìm sản phẩm, thêm vào giỏ và đặt hàng ngay trên website.",
  },
  {
    icon: "bi-headset",
    title: "Hỗ trợ khách hàng",
    description: "Gửi câu hỏi cho shop qua trang Phản hồi khi cần trợ giúp.",
  },
  {
    icon: "bi-globe-asia-australia",
    title: "Sản phẩm Nhật Bản",
    description: "Khám phá nhiều mặt hàng theo các danh mục của cửa hàng.",
  },
];

const purchaseSteps: PurchaseStep[] = [
  {
    icon: "bi-search",
    scene: "bi-shop-window",
    tone: "yellow",
    title: "Tìm sản phẩm",
    description: "Duyệt danh mục hoặc dùng thanh tìm kiếm để chọn món hàng.",
  },
  {
    icon: "bi-cart-plus",
    scene: "bi-basket3",
    tone: "pink",
    title: "Thêm vào giỏ",
    description: "Chọn số lượng rồi thêm sản phẩm vào giỏ hàng.",
  },
  {
    icon: "bi-clipboard-check",
    scene: "bi-wallet2",
    tone: "sky",
    title: "Xác nhận đơn",
    description: "Kiểm tra sản phẩm, địa chỉ nhận và phương thức vận chuyển.",
  },
  {
    icon: "bi-credit-card-2-front",
    scene: "bi-truck",
    tone: "green",
    title: "Chọn thanh toán",
    description: "Chọn chuyển khoản hoặc thanh toán khi nhận hàng nếu có.",
  },
  {
    icon: "bi-box-seam",
    scene: "bi-gift",
    tone: "aqua",
    title: "Theo dõi đơn hàng",
    description: "Xem trạng thái mới nhất trong mục Mua hàng.",
  },
  {
    icon: "bi-house-check",
    scene: "bi-boxes",
    tone: "sand",
    title: "Nhận hàng",
    description: "Nhận sản phẩm và gửi đánh giá sau khi đơn được giao.",
  },
];

export default function AboutPage() {
  return (
    <div className="about-page">
      <div className="about-container">
        <section className="about-intro" aria-labelledby="about-page-title">
          <h1 id="about-page-title" className="about-section-title">
            Những Thông Tin Cho Người Dùng Mới
          </h1>

          <div className="about-hero">
            <div className="about-hero-copy">
              <h2>Japan Shop Là Gì?</h2>
              <p>
                Japan Shop là website chuyên cung cấp các mặt hàng nội địa Nhật Bản
                chính hãng: đồ gia dụng, bánh kẹo, mỹ phẩm, truyện tranh anime, đồ chơi
                và quà lưu niệm. Chúng tôi cam kết mang đến sản phẩm chất lượng với mức
                giá hợp lý, cùng dịch vụ giao hàng nhanh trên toàn quốc.
              </p>
            </div>

            <div className="about-hero-visual">
              <img
                src="/images/87d5b33980c2ae8037c95f44cb91e514.jpg"
                alt="Chào mừng bạn đến với Japan Shop"
              />
            </div>
          </div>
        </section>

        <section className="about-why">
          <h2>Tại sao nên chọn Japan Shop?</h2>
          <p className="about-section-description">
            Các tính năng được sắp xếp để bạn tìm sản phẩm, đặt mua và theo dõi đơn
            hàng thuận tiện hơn.
          </p>

          <div className="about-benefits-grid">
            {benefits.map((benefit) => (
              <article className="about-benefit" key={benefit.title}>
                <span className="about-icon" aria-hidden="true">
                  <i className={`bi ${benefit.icon}`} />
                </span>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-process" aria-labelledby="about-process-title">
          <h2 id="about-process-title" className="about-process-title">
            Quy trình mua sắm tại web
          </h2>

          <ol className="about-steps-grid">
            {purchaseSteps.map((step, index) => (
              <li className={`about-step about-step--${step.tone}`} key={step.title}>
                <span className="about-step-scene" aria-hidden="true">
                  <span className="about-step-badge">
                    <i className={`bi ${step.scene}`} />
                  </span>
                </span>

                <div className="about-step-body">
                  <i className={`bi ${step.icon} about-step-icon`} aria-hidden="true" />
                  <h3>{step.title}</h3>
                  <p>
                    <strong>Bước {index + 1}:</strong> {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
