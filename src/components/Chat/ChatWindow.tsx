import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Conversation } from "../../types/chats";
import useLanguage from "../../hooks/useLanguage";

interface ChatWindowProps {
  conversation: Conversation;
  onSend: (text: string) => void;
}

export default function ChatWindow({ conversation, onSend }: ChatWindowProps) {
  const { t } = useLanguage();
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
    <section className="chat-window" aria-label={t("chat.withShop", { shop: conversation.name })}>
      <div className="chat-window-head">
        <span className="chat-window-title">{conversation.name}</span>
      </div>

      <div className="chat-messages" ref={messagesRef}>
        <div className="chat-notice">
          <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
          <p>
            <strong>{t("chat.safetyTitle")}</strong> {t("chat.safetyNotice")}
          </p>
        </div>

        {conversation.messages.length === 0 ? (
          <div className="chat-empty-state">
            <span className="chat-empty-avatar" aria-hidden="true">
              {conversation.name.trim().charAt(0).toLocaleUpperCase("vi") || "店"}
            </span>
            <strong>{conversation.name}</strong>
            <span>{t("chat.startMessage")}</span>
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
          aria-label={t("chat.messageContent")}
          placeholder={t("chat.messagePlaceholder")}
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
          <div className="chat-tool-group" aria-label={t("chat.tools")}>
            <button type="button" title={t("chat.emoji")} aria-label={t("chat.emoji")}>
              <i className="bi bi-emoji-smile" />
            </button>
            <button type="button" title={t("chat.sendImage")} aria-label={t("chat.sendImage")}>
              <i className="bi bi-image" />
            </button>
            <button type="button" title={t("chat.orders")} aria-label={t("chat.orders")}>
              <i className="bi bi-receipt" />
            </button>
          </div>
          <button
            type="submit"
            className="chat-send"
            disabled={!draft.trim()}
            title={t("chat.sendMessage")}
            aria-label={t("chat.sendMessage")}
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
