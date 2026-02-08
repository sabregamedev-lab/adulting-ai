import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Conversation } from "./types";
import {
  getConversations,
  saveConversation,
  deleteConversation,
  clearAllConversations,
  toggleBookmark as toggleBookmarkStorage,
} from "./storage";

interface ConversationContextType {
  conversations: Conversation[];
  loading: boolean;
  addOrUpdateConversation: (conversation: Conversation) => Promise<void>;
  removeConversation: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
  toggleBookmark: (id: string) => Promise<boolean>;
  getBookmarked: () => Conversation[];
  refresh: () => Promise<void>;
}

const ConversationContext = createContext<ConversationContextType | undefined>(undefined);

export function ConversationProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await getConversations();
    setConversations(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addOrUpdateConversation = useCallback(async (conversation: Conversation) => {
    await saveConversation(conversation);
    await refresh();
  }, [refresh]);

  const removeConversation = useCallback(async (id: string) => {
    await deleteConversation(id);
    await refresh();
  }, [refresh]);

  const clearAll = useCallback(async () => {
    await clearAllConversations();
    setConversations([]);
  }, []);

  const toggleBookmark = useCallback(async (id: string) => {
    const result = await toggleBookmarkStorage(id);
    await refresh();
    return result;
  }, [refresh]);

  const getBookmarked = useCallback(() => {
    return conversations.filter((c) => c.bookmarked);
  }, [conversations]);

  return (
    <ConversationContext.Provider
      value={{
        conversations,
        loading,
        addOrUpdateConversation,
        removeConversation,
        clearAll,
        toggleBookmark,
        getBookmarked,
        refresh,
      }}
    >
      {children}
    </ConversationContext.Provider>
  );
}

export function useConversations() {
  const ctx = useContext(ConversationContext);
  if (!ctx) {
    throw new Error("useConversations must be used within a ConversationProvider");
  }
  return ctx;
}
