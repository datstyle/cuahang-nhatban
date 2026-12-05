import { useCallback, useEffect, useRef, useState } from "react";
import type { Category } from "../../types";
import type { Lang } from "../../types";
import useAuth from "../../types/useAuth";
import useClickOutside from "../menu/useClickOutside";
import TopBarButton from "../menu/TopBarButton";
import type { Conversation } from "../../types/chats";
import useLanguage from "../../hooks/useLanguage";
import { getCategoryName } from "../../utils/localize";
import ChatList from "./ChatList";
import ChatWindow from "./ChatWindow";

interface ChatMenuProps {
  categories: Category[];
}

function getShopName(category: Category, language: Lang, suffix: string): string {
  const name = getCategoryName(category, language);
  return language === "ja" ? `${name}${suffix}` : `${name} ${suffix}`;
}

function getStorageKey(email: string): string {
  return `japan-shop-chats:${email || "guest"}`;
}

export default function ChatMenu({ categories }: ChatMenuProps) {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const storageKey = getStorageKey(user?.email?.trim().toLowerCase() ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setIsOpen(false), []);
  useClickOutside(wrapperRef, closeMenu);

  useEffect(() => {
    if (categories.length === 0) return;

    let savedConversations: Conversation[] = [];

    try {
      const raw = localStorage.getItem(storageKey);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        savedConversations = parsed as Conversation[];
      }
    } catch {
      savedConversations = [];
    }

    const nextConversations = categories.map((category) => {
      const saved = savedConversations.find(
        (conversation) => conversation.id === category.id,
      );

      return saved
        ? { ...saved, name: getShopName(category, language, t("chat.shopSuffix")) }
        : {
            id: category.id,
            name: getShopName(category, language, t("chat.shopSuffix")),
            date: "",
            unread: 0,
            messages: [],
          };
    });

    setConversations(nextConversations);
    setActiveId((currentId) =>
      nextConversations.some((conversation) => conversation.id === currentId)
        ? currentId
        : nextConversations[0]?.id ?? null,
    );
    setLoadedKey(storageKey);
  }, [categories, language, storageKey, t]);

  useEffect(() => {
    if (loadedKey !== storageKey) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(conversations));
    } catch {
      return;
    }
  }, [conversations, loadedKey, storageKey]);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeId,
  );

  const totalUnread = conversations.reduce(
    (total, conversation) => total + conversation.unread,
    0,
  );

  const handleSelect = (id: string) => {
    setActiveId(id);
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id
          ? { ...conversation, unread: 0 }
          : conversation,
      ),
    );
  };

  const handleSend = (text: string) => {
    if (!activeId) return;

    const now = new Date();
    const time = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const date = now.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
    });

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === activeId
          ? {
              ...conversation,
              date,
              unread: 0,
              messages: [
                ...conversation.messages,
                {
                  id: Date.now(),
                  from: "me",
                  text,
                  time,
                },
              ],
            }
          : conversation,
      ),
    );
  };

  return (
    <div className="chat-menu-wrap" ref={wrapperRef}>
      <TopBarButton
        icon="bi-send"
        label={t("chat.label")}
        className={isOpen ? "active" : ""}
        onClick={() => setIsOpen((open) => !open)}
      />

      {isOpen && (
        <section className="chat-popup" role="dialog" aria-label={t("chat.title")}>
          <div className="chat-head">
            <h5>
              {t("chat.title")} {totalUnread > 0 && <small>({totalUnread})</small>}
            </h5>
            <button type="button" title={t("chat.close")} aria-label={t("chat.close")} onClick={closeMenu}>
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="chat-body">
            <ChatList
              conversations={conversations}
              activeId={activeId}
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
                <span>{t("chat.noShops")}</span>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
