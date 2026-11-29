export interface ChatMessage {
  id: number;
  from: "me" | "shop";
  text: string;
  time: string;
}

export interface Conversation {
  id: string;
  name: string;
  date: string;
  unread: number;
  messages: ChatMessage[];
}
