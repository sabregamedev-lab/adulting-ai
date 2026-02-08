import { useCallback, useEffect, useRef, useState } from "react";
import {
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useProfile } from "@/lib/profile-context";
import { useConversations } from "@/lib/conversation-context";
import { ChatMessage, Conversation, INCOME_LABELS } from "@/lib/types";
import { trpc } from "@/lib/trpc";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function MarkdownText({ content, color }: { content: string; color: string }) {
  const lines = content.split("\n");

  return (
    <View style={mdStyles.container}>
      {lines.map((line, i) => {
        const trimmed = line.trim();

        if (trimmed.startsWith("## ")) {
          return (
            <Text key={i} style={[mdStyles.heading, { color }]}>
              {trimmed.replace(/^##\s*/, "")}
            </Text>
          );
        }

        if (trimmed.startsWith("### ")) {
          return (
            <Text key={i} style={[mdStyles.subheading, { color }]}>
              {trimmed.replace(/^###\s*/, "")}
            </Text>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <View key={i} style={[mdStyles.blockquote, { borderLeftColor: "#F59E0B" }]}>
              <Text style={[mdStyles.blockquoteText, { color }]}>
                {trimmed.replace(/^>\s*/, "")}
              </Text>
            </View>
          );
        }

        if (/^\d+\.\s/.test(trimmed)) {
          const num = trimmed.match(/^(\d+)\./)?.[1] || "";
          const text = trimmed.replace(/^\d+\.\s*/, "");
          return (
            <View key={i} style={mdStyles.listItem}>
              <View style={[mdStyles.numberBadge, { backgroundColor: "#6C5CE7" }]}>
                <Text style={mdStyles.numberText}>{num}</Text>
              </View>
              <Text style={[mdStyles.listText, { color }]}>
                {renderInline(text, color)}
              </Text>
            </View>
          );
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <View key={i} style={mdStyles.bulletItem}>
              <Text style={[mdStyles.bullet, { color: "#6C5CE7" }]}>•</Text>
              <Text style={[mdStyles.listText, { color }]}>
                {renderInline(trimmed.replace(/^[-*]\s*/, ""), color)}
              </Text>
            </View>
          );
        }

        if (trimmed === "") {
          return <View key={i} style={mdStyles.spacer} />;
        }

        return (
          <Text key={i} style={[mdStyles.paragraph, { color }]}>
            {renderInline(trimmed, color)}
          </Text>
        );
      })}
    </View>
  );
}

function renderInline(text: string, color: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <Text key={i} style={{ fontWeight: "700", color }}>
          {part.slice(2, -2)}
        </Text>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <Text key={i} style={[mdStyles.inlineCode, { color: "#6C5CE7" }]}>
          {part.slice(1, -1)}
        </Text>
      );
    }
    return <Text key={i}>{part}</Text>;
  });
}

export default function ChatScreen() {
  const params = useLocalSearchParams<{ question?: string; category?: string; conversationId?: string }>();
  const router = useRouter();
  const colors = useColors();
  const { profile } = useProfile();
  const { conversations, addOrUpdateConversation, toggleBookmark } = useConversations();
  const scrollRef = useRef<ScrollView>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId] = useState(() => params.conversationId || generateId());
  const [category] = useState(params.category || "general");
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [usedLawSearch, setUsedLawSearch] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  const chatMutation = trpc.ai.chat.useMutation();

  useEffect(() => {
    if (hasInitialized) return;
    setHasInitialized(true);

    if (params.conversationId) {
      const existing = conversations.find((c) => c.id === params.conversationId);
      if (existing) {
        setMessages(existing.messages);
        setIsBookmarked(existing.bookmarked || false);
        return;
      }
    }

    if (params.question && params.question.trim()) {
      const userMsg: ChatMessage = {
        id: generateId(),
        role: "user",
        content: params.question,
        timestamp: Date.now(),
      };
      setMessages([userMsg]);
      sendToAI([userMsg]);
    }
  }, [hasInitialized]);

  const sendToAI = useCallback(
    async (msgs: ChatMessage[]) => {
      setIsLoading(true);
      try {
        const result = await chatMutation.mutateAsync({
          messages: msgs.map((m) => ({ role: m.role, content: m.content })),
          profile: {
            age: profile.age || "not specified",
            state: profile.state || "not specified",
            income: profile.income ? INCOME_LABELS[profile.income] || profile.income : "not specified",
          },
          category,
        });

        if (result.usedLawSearch) {
          setUsedLawSearch(true);
        }

        const assistantMsg: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: result.content,
          timestamp: Date.now(),
        };

        const updatedMessages = [...msgs, assistantMsg];
        setMessages(updatedMessages);

        const title = msgs[0]?.content.slice(0, 60) || "New conversation";
        const conv: Conversation = {
          id: conversationId,
          title,
          messages: updatedMessages,
          createdAt: msgs[0]?.timestamp || Date.now(),
          category,
          bookmarked: isBookmarked,
        };
        await addOrUpdateConversation(conv);

        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
      } catch (err) {
        console.error("Chat error:", err);
        const errorMsg: ChatMessage = {
          id: generateId(),
          role: "assistant",
          content: "Sorry, I had trouble processing that. Please try again.",
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [chatMutation, profile, category, conversationId, isBookmarked, addOrUpdateConversation]
  );

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isLoading) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const userMsg: ChatMessage = {
      id: generateId(),
      role: "user",
      content: text,
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    sendToAI(updatedMessages);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [input, isLoading, messages, sendToAI]);

  const handleBookmark = useCallback(async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const result = await toggleBookmark(conversationId);
    setIsBookmarked(result);
  }, [conversationId, toggleBookmark]);

  return (
    <ScreenContainer edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.headerBtn,
              { backgroundColor: colors.surface },
              pressed && { opacity: 0.7 },
            ]}
          >
            <MaterialIcons name="arrow-back" size={22} color={colors.foreground} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
              {messages[0]?.content.slice(0, 30) || "New Chat"}
              {(messages[0]?.content.length || 0) > 30 ? "..." : ""}
            </Text>
            {usedLawSearch && profile.state ? (
              <View style={styles.lawBadge}>
                <MaterialIcons name="gavel" size={12} color={colors.primary} />
                <Text style={[styles.lawBadgeText, { color: colors.primary }]}>
                  {profile.state} laws
                </Text>
              </View>
            ) : null}
          </View>

          <Pressable
            onPress={handleBookmark}
            style={({ pressed }) => [
              styles.headerBtn,
              { backgroundColor: colors.surface },
              pressed && { opacity: 0.7 },
            ]}
          >
            <MaterialIcons
              name={isBookmarked ? "bookmark" : "bookmark-border"}
              size={22}
              color={isBookmarked ? colors.primary : colors.muted}
            />
          </Pressable>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {messages.length === 0 && !isLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                Ask me anything about adulting
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
                I'll give you clear, step-by-step answers personalized to your situation.
              </Text>
            </View>
          ) : null}

          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageBubble,
                msg.role === "user"
                  ? [styles.userBubble, { backgroundColor: colors.primary }]
                  : [styles.assistantBubble, { backgroundColor: colors.card, borderColor: colors.border }],
              ]}
            >
              {msg.role === "assistant" ? (
                <View style={styles.assistantHeader}>
                  <View style={[styles.aiAvatar, { backgroundColor: colors.primary + "15" }]}>
                    <MaterialIcons name="chat-bubble" size={14} color={colors.primary} />
                  </View>
                  <Text style={[styles.aiLabel, { color: colors.primary }]}>Adulting AI</Text>
                </View>
              ) : null}

              {msg.role === "assistant" ? (
                <MarkdownText content={msg.content} color={colors.foreground} />
              ) : (
                <Text style={[styles.messageText, { color: "#FFFFFF" }]}>{msg.content}</Text>
              )}
            </View>
          ))}

          {isLoading && (
            <View style={[styles.assistantBubble, styles.messageBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.assistantHeader}>
                <View style={[styles.aiAvatar, { backgroundColor: colors.primary + "15" }]}>
                  <MaterialIcons name="chat-bubble" size={14} color={colors.primary} />
                </View>
                <Text style={[styles.aiLabel, { color: colors.primary }]}>Thinking...</Text>
              </View>
              <View style={styles.loadingDots}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.muted }]}>
                  Researching your question...
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={[styles.inputArea, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
          <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textInput, { color: colors.foreground }]}
              placeholder="Ask a follow-up question..."
              placeholderTextColor={colors.muted}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={2000}
              returnKeyType="done"
              onSubmitEditing={handleSend}
              editable={!isLoading}
            />
            <Pressable
              onPress={handleSend}
              disabled={!input.trim() || isLoading}
              style={({ pressed }) => [
                styles.sendButton,
                { backgroundColor: input.trim() ? colors.primary : colors.border },
                pressed && input.trim() && { transform: [{ scale: 0.95 }] },
              ]}
            >
              <MaterialIcons name="arrow-upward" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const mdStyles = StyleSheet.create({
  container: { gap: 4 },
  heading: { fontSize: 18, fontWeight: "700", marginTop: 8, marginBottom: 4, lineHeight: 24 },
  subheading: { fontSize: 16, fontWeight: "600", marginTop: 6, marginBottom: 2, lineHeight: 22 },
  paragraph: { fontSize: 15, lineHeight: 23 },
  blockquote: { borderLeftWidth: 3, paddingLeft: 12, paddingVertical: 6, marginVertical: 4 },
  blockquoteText: { fontSize: 14, lineHeight: 21, fontStyle: "italic" },
  listItem: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginVertical: 4 },
  numberBadge: { width: 24, height: 24, borderRadius: 12, justifyContent: "center", alignItems: "center", marginTop: 1 },
  numberText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  bulletItem: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginVertical: 2 },
  bullet: { fontSize: 16, lineHeight: 23, fontWeight: "700" },
  listText: { fontSize: 15, lineHeight: 23, flex: 1 },
  inlineCode: { fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 14, fontWeight: "600" },
  spacer: { height: 8 },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    gap: 12,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  lawBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  lawBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 120,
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
  messagesContent: {
    padding: 16,
    paddingBottom: 8,
    gap: 12,
  },
  messageBubble: {
    borderRadius: 18,
    padding: 14,
    maxWidth: "88%",
  },
  userBubble: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 6,
  },
  assistantBubble: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: 6,
    borderWidth: 1,
  },
  assistantHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  aiAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  aiLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  messageText: {
    fontSize: 16,
    lineHeight: 24,
  },
  loadingDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
  },
  inputArea: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 0.5,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: 22,
    borderWidth: 1,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
    lineHeight: 22,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
});
