import { useCallback, useState } from "react";
import {
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useProfile } from "@/lib/profile-context";
import { TOPIC_CATEGORIES, QUICK_QUESTIONS } from "@/lib/types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

export default function AskScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile } = useProfile();
  const [question, setQuestion] = useState("");

  const handleAsk = useCallback(
    (text: string, category?: string) => {
      if (!text.trim()) return;
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      router.push({
        pathname: "/chat",
        params: { question: text.trim(), category: category || "general" },
      });
      setQuestion("");
    },
    [router]
  );

  const handleSubmit = useCallback(() => {
    handleAsk(question);
  }, [question, handleAsk]);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Ask Anything</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Get step-by-step guidance on any adulting topic
            {profile.state ? `, personalized for ${profile.state}` : ""}
          </Text>
        </View>

        {/* Input Area */}
        <View style={[styles.inputCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TextInput
            style={[styles.textInput, { color: colors.foreground }]}
            placeholder="What do you need help with?"
            placeholderTextColor={colors.muted}
            value={question}
            onChangeText={setQuestion}
            multiline
            maxLength={500}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />
          <Pressable
            onPress={handleSubmit}
            disabled={!question.trim()}
            style={({ pressed }) => [
              styles.askButton,
              { backgroundColor: question.trim() ? colors.primary : colors.border },
              pressed && question.trim() && { transform: [{ scale: 0.97 }], opacity: 0.9 },
            ]}
          >
            <MaterialIcons name="arrow-upward" size={20} color="#FFFFFF" />
            <Text style={styles.askButtonText}>Ask</Text>
          </Pressable>
        </View>

        {/* Popular Questions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Popular Questions</Text>
          <View style={styles.questionsGrid}>
            {QUICK_QUESTIONS.map((q) => (
              <Pressable
                key={q}
                onPress={() => handleAsk(q)}
                style={({ pressed }) => [
                  styles.questionCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  pressed && { transform: [{ scale: 0.97 }], opacity: 0.8 },
                ]}
              >
                <MaterialIcons name="chat-bubble-outline" size={16} color={colors.primary} />
                <Text style={[styles.questionText, { color: colors.foreground }]} numberOfLines={2}>
                  {q}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Browse by Topic */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Browse by Topic</Text>
          {TOPIC_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => handleAsk(cat.samplePrompt, cat.id)}
              style={({ pressed }) => [
                styles.topicRow,
                { backgroundColor: colors.card, borderColor: colors.border },
                pressed && { opacity: 0.8 },
              ]}
            >
              <View style={[styles.topicIcon, { backgroundColor: cat.color + "18" }]}>
                <Text style={styles.topicEmoji}>{cat.emoji}</Text>
              </View>
              <View style={styles.topicInfo}>
                <Text style={[styles.topicLabel, { color: colors.foreground }]}>{cat.label}</Text>
                <Text style={[styles.topicDesc, { color: colors.muted }]} numberOfLines={1}>
                  {cat.description}
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={colors.muted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  inputCard: {
    marginHorizontal: 20,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
    marginBottom: 28,
  },
  textInput: {
    fontSize: 16,
    minHeight: 60,
    maxHeight: 120,
    lineHeight: 22,
  },
  askButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  askButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 14,
    paddingHorizontal: 20,
  },
  questionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 10,
  },
  questionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    width: "47%",
    flexGrow: 1,
  },
  questionText: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
    lineHeight: 19,
  },
  topicRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
  },
  topicIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  topicEmoji: {
    fontSize: 20,
  },
  topicInfo: {
    flex: 1,
  },
  topicLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  topicDesc: {
    fontSize: 13,
  },
});
