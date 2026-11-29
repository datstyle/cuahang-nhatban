import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { sendChatMessage } from "../../services/chatbotService";
import type { ChatTurn } from "../../services/chatbotService";
import "../../css/Chatbot.css";

/**
 * Thay bằng ảnh robot của bạn nếu muốn:
 * - Bỏ ảnh vào `public/` rồi dùng: const CHATBOT_AVATAR = "/chatbot.png";
 * - Hoặc: import chatbotAvatar from "../../assets/chatbot.png";
 *   const CHATBOT_AVATAR = chatbotAvatar;
 * Để "" thì dùng icon robot mặc định (bootstrap-icons).
 * Nếu ảnh lỗi, widget tự fallback về icon.
 */
const CHATBOT_AVATAR = "";

const BOT_NAME = "Trợ lý Japan Shop";

const SUGGESTIONS = [
  "Phí ship bao nhiêu?",
  "Có bánh Matcha KitKat không?",
  "Chính sách đổi trả thế nào?",
];

interface ChatMessage {
  id: number;
  from: "bot" | "me";
  text: string;
  time: string;
  isError?: boolean;
  isGreeting?: boolean;
}

const formatTime = () =>
  new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

/** Dọn markdown còn sót để bong bóng chat hiển thị sạch. */
const cleanReply = (text: string) =>
  text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .trim();

const createGreeting = (): ChatMessage => ({
  id: 1,
  from: "bot",
  time: formatTime(),
  isGreeting: true,
  text: "Xin chào! Mình là trợ lý ảo của JAPANSHOP. Bạn muốn hỏi về sản phẩm, phí ship hay chính sách đổi trả ạ?",
});

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([createGreeting()]);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [messages.length, isSending, isOpen]);

  const history: ChatTurn[] = messages
    .filter((message) => !message.isGreeting && !message.isError)
    .map((message) => ({
      role: message.from === "me" ? "user" : "assistant",
      content: message.text,
    }));

  const handleSend = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isSending) return;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setMessages((current) => [
      ...current,
      { id: Date.now(), from: "me", text, time: formatTime() },
    ]);
    setDraft("");
    setIsSending(true);

    try {
      const reply = await sendChatMessage(history, text);

      // Bỏ qua phản hồi cũ nếu người dùng đã bấm "làm mới" hội thoại.
      if (requestId !== requestIdRef.current) return;

      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          from: "bot",
          text: cleanReply(reply),
          time: formatTime(),
        },
      ]);
    } catch (error) {
      if (requestId !== requestIdRef.current) return;

      const isAbort = error instanceof DOMException && error.name === "AbortError";
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          from: "bot",
          time: formatTime(),
          isError: true,
          text: isAbort
            ? "Máy chủ phản hồi hơi lâu. Bạn thử gửi lại giúp mình nhé!"
            : "Xin lỗi, mình đang gặp sự cố kết nối. Bạn thử lại sau ít phút nhé!",
        },
      ]);
      console.error("[Chatbot]", error);
    } finally {
      if (requestId === requestIdRef.current) setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSend(draft);
  };

  const handleReset = () => {
    requestIdRef.current += 1;
    setIsSending(false);
    setMessages([createGreeting()]);
    setDraft("");
  };

  const showImage = Boolean(CHATBOT_AVATAR) && !avatarError;

  const avatar = (className: string) =>
    showImage ? (
      <img
        className={className}
        src={CHATBOT_AVATAR}
        alt="Trợ lý ảo"
        onError={() => setAvatarError(true)}
      />
    ) : (
      <i className={`bi bi-robot ${className}`} />
    );

  const showSuggestions = messages.length === 1 && !isSending;

  return (
    <div className={`chatbot${isOpen ? " is-open" : ""}`}>
      {isOpen && (
        <section className="chatbot-panel" aria-label="Trợ lý ảo JAPANSHOP">
          <header className="chatbot-head">
            <div className="chatbot-avatar">{avatar("chatbot-avatar-img")}</div>
            <div className="chatbot-head-info">
              <strong>{BOT_NAME}</strong>
              <span>
                <i className="bi bi-circle-fill" /> Đang trực tuyến
              </span>
            </div>
            <button
              type="button"
              className="chatbot-icon-btn"
              title="Làm mới hội thoại"
              aria-label="Làm mới hội thoại"
              onClick={handleReset}
            >
              <i className="bi bi-arrow-clockwise" />
            </button>
            <button
              type="button"
              className="chatbot-icon-btn"
              title="Đóng"
              aria-label="Đóng trợ lý ảo"
              onClick={() => setIsOpen(false)}
            >
              <i className="bi bi-x-lg" />
            </button>
          </header>

          <div className="chatbot-messages" ref={scrollRef}>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`chatbot-msg ${message.from}${
                  message.isError ? " error" : ""
                }`}
              >
                <div className="chatbot-bubble">{message.text}</div>
                <small>{message.time}</small>
              </div>
            ))}

            {isSending && (
              <div className="chatbot-msg bot">
                <div className="chatbot-bubble chatbot-typing" aria-label="Đang trả lời">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {showSuggestions && (
              <div className="chatbot-suggestions">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void handleSend(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form className="chatbot-input" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Nhập tin nhắn..."
              value={draft}
              maxLength={500}
              disabled={isSending}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Nhập tin nhắn"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isSending}
              title="Gửi"
              aria-label="Gửi tin nhắn"
            >
              <i className="bi bi-send-fill" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chatbot-toggle"
        aria-label={isOpen ? "Đóng trợ lý ảo" : "Mở trợ lý ảo"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <i className="bi bi-x-lg" />
        ) : (
          <>
            {avatar("chatbot-toggle-img")}
            <span className="chatbot-pulse" />
          </>
        )}
      </button>
    </div>
  );
}
