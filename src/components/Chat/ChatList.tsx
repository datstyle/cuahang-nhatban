import { useState } from "react";
import type { Conversation } from "../../types/chats";

interface ChatListProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export default function ChatList({
  conversations,
  activeId,
  onSelect,
}: ChatListProps) {
  const [keyword, setKeyword] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const normalizedKeyword = keyword.trim().toLocaleLowerCase("vi");

  const filteredConversations = conversations.filter((conversation) => {
    const matchesName = conversation.name
      .toLocaleLowerCase("vi")
      .includes(normalizedKeyword);
    const matchesFilter = filter === "all" || conversation.unread > 0;
    return matchesName && matchesFilter;
  });

  return (
    <aside className="chat-list">
      <div className="chat-list-tools">
        <label className="chat-search">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm theo tên shop"
            placeholder="Tìm theo tên shop"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </label>

        <select
          className="chat-filter"
          aria-label="Lọc cuộc trò chuyện"
          value={filter}
          onChange={(event) => setFilter(event.target.value as "all" | "unread")}
        >
          <option value="all">Tất cả</option>
          <option value="unread">Chưa đọc</option>
        </select>
      </div>

      <div className="chat-list-items">
        {filteredConversations.map((conversation) => {
          const lastMessage =
            conversation.messages[conversation.messages.length - 1];

          return (
            <button
              key={conversation.id}
              type="button"
              className={`chat-conv${conversation.id === activeId ? " on" : ""}`}
              data-sound-hover="true"
              data-sound-click="true"
              aria-current={conversation.id === activeId ? "true" : undefined}
              onClick={() => onSelect(conversation.id)}
            >
              <span className="chat-avatar" aria-hidden="true">
                {conversation.name.trim().charAt(0).toLocaleUpperCase("vi") || "店"}
              </span>
              <span className="chat-conv-info">
                <span className="chat-conv-top">
                  <span className="chat-conv-name">{conversation.name}</span>
                  <small>{conversation.date}</small>
                </span>
                <span className="chat-conv-bottom">
                  <span className="chat-conv-last">
                    {lastMessage?.text ?? "Bắt đầu trò chuyện với shop"}
                  </span>
                  {conversation.unread > 0 && (
                    <span className="chat-badge">{conversation.unread}</span>
                  )}
                </span>
              </span>
            </button>
          );
        })}

        {filteredConversations.length === 0 && (
          <p className="chat-none">
            {conversations.length === 0
              ? "Chưa có shop để trò chuyện."
              : "Không tìm thấy cuộc trò chuyện."}
          </p>
        )}
      </div>
    </aside>
  );
}
