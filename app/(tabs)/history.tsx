import { useCallback } from "react";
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
  } else {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
}

export default function HistoryScreen() {
  const router = useRouter();
  const colors = useColors();
  const { conversations, removeConversation, clearAll, loading } = useConversations();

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
      Alert.alert("Delete Conversation", "Are you sure you want to delete this conversation?", [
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

  const handleClearAll = useCallback(() => {
    if (Platform.OS === "web") {
      clearAll();
      return;
    }
    Alert.alert("Clear All History", "This will delete all your past conversations.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear All",
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          clearAll();
        },
      },
    ]);
  }, [clearAll]);

  const renderItem = useCallback(
    ({ item }: { item: Conversation }) => (
      <Pressable
        onPress={() => handleOpenConversation(item)}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          pressed && { opacity: 0.7 },
        ]}
      >
        <View style={styles.cardContent}>
          <Text style={styles.cardEmoji}>{getCategoryEmoji(item.category)}</Text>
          <View style={styles.cardText}>
            <Text
              style={[styles.cardTitle, { color: colors.foreground }]}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            <Text style={[styles.cardMeta, { color: colors.muted }]}>
              {formatDate(item.createdAt)} · {item.messages.length} messages
            </Text>
          </View>
          <Pressable
            onPress={() => handleDelete(item.id)}
            style={({ pressed }) => [styles.deleteButton, pressed && { opacity: 0.5 }]}
          >
            <MaterialIcons name="delete-outline" size={20} color={colors.muted} />
          </Pressable>
        </View>
      </Pressable>
    ),
    [colors, handleOpenConversation, handleDelete]
  );

  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>History</Text>
          {conversations.length > 0 && (
            <Pressable
              onPress={handleClearAll}
              style={({ pressed }) => [pressed && { opacity: 0.6 }]}
            >
              <Text style={[styles.clearText, { color: colors.error }]}>Clear All</Text>
            </Pressable>
          )}
        </View>

        {conversations.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No conversations yet
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
              Your past questions and answers will appear here.
            </Text>
          </View>
        ) : (
          <FlatList
            data={conversations}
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  clearText: {
    fontSize: 15,
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 10,
    paddingBottom: 24,
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardEmoji: {
    fontSize: 28,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
  },
  cardMeta: {
    fontSize: 13,
  },
  deleteButton: {
    padding: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 56,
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
