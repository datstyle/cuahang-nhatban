import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Conversation } from "../../types/chats";

interface ChatWindowProps {
  conversation: Conversation;
  onSend: (text: string) => void;
}

export default function ChatWindow({ conversation, onSend }: ChatWindowProps) {
  const [draft, setDraft] = useState("");
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const messagesElement = messagesRef.current;
    if (messagesElement) messagesElement.scrollTop = messagesElement.scrollHeight;
  }, [conversation.messages.length]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message) return;

    onSend(message);
    setDraft("");
  };

  return (
    <section className="chat-window" aria-label={`Trò chuyện với ${conversation.name}`}>
      <div className="chat-window-head">
        <span className="chat-window-title">{conversation.name}</span>
      </div>

      <div className="chat-messages" ref={messagesRef}>
        <div className="chat-notice">
          <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
          <p>
            <strong>Lưu ý:</strong> Không chia sẻ mật khẩu, mã xác minh hoặc thanh toán
            bên ngoài ứng dụng. Hãy trao đổi trực tiếp tại đây để bảo vệ giao dịch.
          </p>
        </div>

        {conversation.messages.length === 0 ? (
          <div className="chat-empty-state">
            <span className="chat-empty-avatar" aria-hidden="true">
              {conversation.name.trim().charAt(0).toLocaleUpperCase("vi") || "店"}
            </span>
            <strong>{conversation.name}</strong>
            <span>Gửi tin nhắn để bắt đầu trò chuyện với shop.</span>
          </div>
        ) : (
          conversation.messages.map((message) => (
            <div
              key={message.id}
              className={`chat-msg${message.from === "me" ? " me" : ""}`}
            >
              <span>{message.text}</span>
              <small>{message.time}</small>
            </div>
          ))
        )}
      </div>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <textarea
          aria-label="Nội dung tin nhắn"
          placeholder="Nhập nội dung tin nhắn"
          value={draft}
          rows={2}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="chat-composer-tools">
          <div className="chat-tool-group" aria-label="Công cụ tin nhắn">
            <button type="button" title="Biểu tượng cảm xúc" aria-label="Biểu tượng cảm xúc">
              <i className="bi bi-emoji-smile" />
            </button>
            <button type="button" title="Gửi hình ảnh" aria-label="Gửi hình ảnh">
              <i className="bi bi-image" />
            </button>
            <button type="button" title="Đơn hàng" aria-label="Đơn hàng">
              <i className="bi bi-receipt" />
            </button>
          </div>
          <button
            type="submit"
            className="chat-send"
            disabled={!draft.trim()}
            title="Gửi tin nhắn"
            aria-label="Gửi tin nhắn"
            data-sound-hover="true"
            data-sound-click="true"
          >
            <i className="bi bi-send-fill" />
          </button>
        </div>
      </form>
    </section>
  );
}
