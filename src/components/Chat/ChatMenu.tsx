import { useCallback, useRef, useState } from "react";
import type { Category } from "../../types";
import useAuth from "../../types/useAuth";
import useClickOutside from "../menu/useClickOutside";
import TopBarButton from "../menu/TopBarButton";
import useLanguage from "../../hooks/useLanguage";
import type { Conversation } from "../../types/chats";
import { readStoredArray } from "../../utils/storage";
import ChatList from "./ChatList";
import ChatWindow from "./ChatWindow";

interface ChatMenuProps {
  categories: Category[];
}

function getShopName(category: Category): string {
  return `${category.name} Shop`;
}

function getStorageKey(email: string): string {
  return `japan-shop-chats:${email || "guest"}`;
}

export default function ChatMenu({ categories }: ChatMenuProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const storageKey = getStorageKey(user?.email?.trim().toLowerCase() ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setIsOpen(false), []);
  useClickOutside(wrapperRef, closeMenu);

  return (
    <div className="chat-menu-wrap" ref={wrapperRef}>
      <TopBarButton
        icon="bi-send"
        label={t("topbar.chat")}
        className={isOpen ? "active" : ""}
        onClick={() => setIsOpen((open) => !open)}
      />
      <ChatPopup
        key={storageKey}
        categories={categories}
        storageKey={storageKey}
        isOpen={isOpen}
        onClose={closeMenu}
      />
    </div>
  );
}

interface ChatPopupProps extends ChatMenuProps {
  storageKey: string;
  isOpen: boolean;
  onClose: () => void;
}

function ChatPopup({ categories, storageKey, isOpen, onClose }: ChatPopupProps) {
  const [savedConversations, setSavedConversations] = useState(() =>
    readStoredArray<Conversation>(storageKey),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const savedById = new Map(
    savedConversations.map((conversation) => [conversation.id, conversation]),
  );
  const conversations = categories.map((category): Conversation => ({
    date: "",
    unread: 0,
    messages: [],
    ...savedById.get(category.id),
    id: category.id,
    name: getShopName(category),
  }));
  const activeConversation =
    conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0];
  const totalUnread = conversations.reduce(
    (total, conversation) => total + conversation.unread,
    0,
  );

  const saveConversation = (conversation: Conversation) => {
    const nextConversations = [
      ...savedConversations.filter((saved) => saved.id !== conversation.id),
      conversation,
    ];
    setSavedConversations(nextConversations);

    try {
      localStorage.setItem(storageKey, JSON.stringify(nextConversations));
    } catch {
      return;
    }
  };

  const handleSelect = (id: string) => {
    const conversation = conversations.find((item) => item.id === id);
    if (!conversation) return;

    setSelectedId(id);
    if (conversation.unread) saveConversation({ ...conversation, unread: 0 });
  };

  const handleSend = (text: string) => {
    if (!activeConversation) return;

    const now = new Date();
    const time = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const date = now.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
    });

    saveConversation({
      ...activeConversation,
      date,
      unread: 0,
      messages: [
        ...activeConversation.messages,
        { id: now.getTime(), from: "me", text, time },
      ],
    });
  };

  return (
    <section className="chat-popup" role="dialog" aria-label="Trò chuyện">
      <div className="chat-head">
        <h5>
          Chat {totalUnread > 0 && <small>({totalUnread})</small>}
        </h5>
        <button type="button" title="Đóng" aria-label="Đóng trò chuyện" onClick={onClose}>
          <i className="bi bi-x-lg" />
        </button>
      </div>

      <div className="chat-body">
        <ChatList
          conversations={conversations}
          activeId={activeConversation?.id ?? null}
          onSelect={handleSelect}
        />

        {activeConversation ? (
          <ChatWindow
            key={activeConversation.id}
            conversation={activeConversation}
            onSend={handleSend}
          />
        ) : (
          <div className="chat-window chat-unavailable">
            <i className="bi bi-chat-dots" aria-hidden="true" />
            <span>Chưa có cửa hàng để trò chuyện.</span>
          </div>
        )}
      </div>
    </section>
  );
}
