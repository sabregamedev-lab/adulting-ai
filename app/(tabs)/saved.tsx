import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useConversations } from "@/lib/conversation-context";
import { Conversation, TOPIC_CATEGORIES } from "@/lib/types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";

type SavedView = "bookmarks" | "all";

function getCategoryEmoji(categoryId: string): string {
  const cat = TOPIC_CATEGORIES.find((c) => c.id === categoryId);
  return cat?.emoji || "💬";
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return "Today";
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function SavedScreen() {
  const router = useRouter();
  const colors = useColors();
  const { conversations, removeConversation, toggleBookmark } = useConversations();
  const [view, setView] = useState<SavedView>("bookmarks");

  const bookmarked = useMemo(
    () => conversations.filter((conv) => conv.bookmarked),
    [conversations]
  );

  const savedItems = view === "bookmarks" ? bookmarked : conversations;

  const handleOpenConversation = useCallback(
    (conversation: Conversation) => {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      router.push({
        pathname: "/chat",
        params: { conversationId: conversation.id },
      });
    },
    [router]
  );

  const handleDelete = useCallback(
    (id: string) => {
      if (Platform.OS === "web") {
        removeConversation(id);
        return;
      }
      Alert.alert("Delete Conversation", "Remove this saved answer permanently?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            removeConversation(id);
          },
        },
      ]);
    },
    [removeConversation]
  );

  const handleToggleBookmark = useCallback(
    async (id: string) => {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      await toggleBookmark(id);
    },
    [toggleBookmark]
  );

  const renderItem = useCallback(
    ({ item }: { item: Conversation }) => (
      <Pressable
        onPress={() => handleOpenConversation(item)}
        style={({ pressed }) => [
          styles.card,
          { borderColor: colors.border },
          pressed && { opacity: 0.7, transform: [{ scale: 0.99 }] },
        ]}
      >
        <View style={[styles.cardGlass, { backgroundColor: colors.card + "CC" }]} />
        <View style={styles.cardContent}>
          <View style={[styles.cardEmojiWrap, { backgroundColor: colors.primary + "14" }]}>
            <Text style={styles.cardEmoji}>{getCategoryEmoji(item.category)}</Text>
          </View>
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={[styles.cardMeta, { color: colors.muted }]}>
              {formatDate(item.createdAt)} · {item.messages.length} messages
            </Text>
          </View>
          <View style={styles.cardActions}>
            <Pressable
              onPress={() => handleToggleBookmark(item.id)}
              style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
            >
              <MaterialIcons
                name={item.bookmarked ? "bookmark" : "bookmark-border"}
                size={20}
                color={item.bookmarked ? colors.primary : colors.muted}
              />
            </Pressable>
            <Pressable
              onPress={() => handleDelete(item.id)}
              style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
            >
              <MaterialIcons name="delete-outline" size={20} color={colors.muted} />
            </Pressable>
          </View>
        </View>
      </Pressable>
    ),
    [colors, handleOpenConversation, handleDelete, handleToggleBookmark]
  );

  const emptyTitle =
    view === "bookmarks" ? "No bookmarks yet" : "No saved answers yet";
  const emptySubtitle =
    view === "bookmarks"
      ? "Tap the bookmark icon in a chat to save it here."
      : "Your saved answers will show up after you ask questions.";

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <LinearGradient
          colors={[colors.primary + "E6", colors.primary + "88", colors.primary + "22"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.title}>Saved</Text>
              <Text style={styles.subtitle}>Your bookmarks and saved answers</Text>
            </View>
            <View style={[styles.countPill, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Text style={styles.countText}>{bookmarked.length} bookmarked</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.toggleRow}>
          {(["bookmarks", "all"] as SavedView[]).map((option) => {
            const active = view === option;
            return (
              <Pressable
                key={option}
                onPress={() => setView(option)}
                style={({ pressed }) => [
                  styles.toggleButton,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={[styles.toggleText, { color: active ? "#FFFFFF" : colors.muted }]}>
                  {option === "bookmarks" ? "Bookmarks" : "Saved Answers"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {savedItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>✨</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{emptyTitle}</Text>
            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>{emptySubtitle}</Text>
          </View>
        ) : (
          <FlatList
            data={savedItems}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: 12,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  countPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  countText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  toggleRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 12,
    paddingTop: 12,
    paddingBottom: 24,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    overflow: "hidden",
  },
  cardGlass: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.92,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  cardEmojiWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  cardEmoji: {
    fontSize: 20,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  cardMeta: {
    fontSize: 13,
  },
  cardActions: {
    flexDirection: "row",
    gap: 4,
  },
  iconButton: {
    padding: 6,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 52,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
});
