import { useState } from "react";
import type { FormEvent } from "react";
import "../../css/Contact.css";

const CONTACT_EMAIL = "trandat772020@gmail.com";

const TOPICS = ["Sản phẩm", "Đơn hàng", "Trải nghiệm", "Khác"] as const;

export default function ContactPage() {
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("Sản phẩm");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const subject = `[Japan Shop] ${topic} - ${name.trim()}`;
    const body = [
      `Chủ đề: ${topic}`,
      `Họ và tên: ${name.trim()}`,
      `Email phản hồi: ${email.trim()}`,
      "",
      message.trim(),
    ].join("\n");

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNotice("Ứng dụng email sẽ mở với nội dung bạn đã nhập.");
  };

  return (
    <div className="contact-page">
      <div className="contact-frame">
        <header className="contact-intro">
          <h1>Liên hệ với chúng tôi</h1>
          <p>
            Mọi thắc mắc sẽ được phản hồi trong ngày. Bạn có thể hỏi chúng tôi
            bất cứ điều gì, Japan Shop sẽ trả lời qua email.
          </p>
        </header>

        <section className="contact-postcard" aria-label="Biểu mẫu liên hệ">
          <div className="contact-postmark" aria-hidden="true">切手</div>
          <div className="contact-postcard-title" aria-hidden="true">郵便はがき</div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-message-column">
              <fieldset className="contact-topic-group">
                <legend>Bạn muốn hỏi gì về chúng tôi?</legend>
                <div className="contact-topics">
                  {TOPICS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={topic === item ? "selected" : ""}
                      aria-pressed={topic === item}
                      onClick={() => setTopic(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="contact-field contact-message-field" htmlFor="contact-message">
                <span>Nội dung</span>
                <textarea
                  id="contact-message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Viết lời nhắn của bạn..."
                  maxLength={1500}
                  required
                />
              </label>
            </div>

            <div className="contact-details-column">
              <section className="contact-shop-info" aria-labelledby="contact-shop-title">
                <h2 id="contact-shop-title">Cửa hàng Nhật Bản</h2>
                <p>Địa chỉ: ホーチミン市12区、クアンチュン・ソフトウェア・パーク</p>
                <p>Mở cửa: 8:00 - 21:00 hằng ngày</p>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                <a href="tel:0329028115">SĐT: 0329028115</a>
              </section>

              <label className="contact-field" htmlFor="contact-name">
                <span>Họ và tên</span>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </label>

              <label className="contact-field" htmlFor="contact-email">
                <span>Email</span>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </label>

              <div className="contact-submit-row">
                {notice && <p className="contact-notice" role="status">{notice}</p>}
                <button className="contact-submit" type="submit">Gửi tin nhắn</button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
