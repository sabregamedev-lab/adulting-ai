import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserProfile, Conversation, IncomeRange } from "./types";

const KEYS = {
  PROFILE: "@adulting_profile",
  CONVERSATIONS: "@adulting_conversations",
  SETTINGS: "@adulting_settings",
  BOOKMARKS: "@adulting_bookmarks",
};

// ---- Profile ----

const DEFAULT_PROFILE: UserProfile = {
  age: "",
  state: "",
  income: "under_25k",
  onboardingComplete: false,
  name: "",
};

export async function getProfile(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PROFILE);
    if (raw) {
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    }
    return DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile: Partial<UserProfile>): Promise<void> {
  try {
    const current = await getProfile();
    const updated = { ...current, ...profile };
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save profile:", e);
  }
}

// ---- Conversations ----

export async function getConversations(): Promise<Conversation[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CONVERSATIONS);
    if (raw) {
      return JSON.parse(raw);
    }
    return [];
  } catch {
    return [];
  }
}

export async function saveConversation(conversation: Conversation): Promise<void> {
  try {
    const conversations = await getConversations();
    const existingIndex = conversations.findIndex((c) => c.id === conversation.id);
    if (existingIndex >= 0) {
      conversations[existingIndex] = conversation;
    } else {
      conversations.unshift(conversation);
    }
    const trimmed = conversations.slice(0, 100);
    await AsyncStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify(trimmed));
  } catch (e) {
    console.error("Failed to save conversation:", e);
  }
}

export async function deleteConversation(id: string): Promise<void> {
  try {
    const conversations = await getConversations();
    const filtered = conversations.filter((c) => c.id !== id);
    await AsyncStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify(filtered));
  } catch (e) {
    console.error("Failed to delete conversation:", e);
  }
}

export async function clearAllConversations(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify([]));
  } catch (e) {
    console.error("Failed to clear conversations:", e);
  }
}

export async function toggleBookmark(id: string): Promise<boolean> {
  try {
    const conversations = await getConversations();
    const conv = conversations.find((c) => c.id === id);
    if (conv) {
      conv.bookmarked = !conv.bookmarked;
      await AsyncStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify(conversations));
      return conv.bookmarked;
    }
    return false;
  } catch (e) {
    console.error("Failed to toggle bookmark:", e);
    return false;
  }
}

export async function getBookmarkedConversations(): Promise<Conversation[]> {
  try {
    const conversations = await getConversations();
    return conversations.filter((c) => c.bookmarked);
  } catch {
    return [];
  }
}

// ---- Settings ----

export interface AppSettings {
  darkMode: "system" | "light" | "dark";
}

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: "system",
};

export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  try {
    const current = await getSettings();
    const updated = { ...current, ...settings };
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save settings:", e);
  }
}
