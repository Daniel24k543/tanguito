import { create } from 'zustand';
import { ChatMessage, ChatRoom } from '../services/chatService';

interface ChatStore {
  chats: ChatRoom[];
  currentChat: ChatRoom | null;
  messages: ChatMessage[];
  isLoading: boolean;
  
  setChats: (chats: ChatRoom[]) => void;
  setCurrentChat: (chat: ChatRoom | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  setLoading: (loading: boolean) => void;
  
  clearChat: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  chats: [],
  currentChat: null,
  messages: [],
  isLoading: false,
  
  setChats: (chats) => set({ chats }),
  setCurrentChat: (chat) => set({ currentChat: chat }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),
  setLoading: (loading) => set({ isLoading: loading }),
  
  clearChat: () => set({
    currentChat: null,
    messages: []
  })
}));
