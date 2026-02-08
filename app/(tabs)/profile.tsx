import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useProfile } from "@/lib/profile-context";
import { useConversations } from "@/lib/conversation-context";
import { US_STATES, INCOME_LABELS, IncomeRange } from "@/lib/types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

const INCOME_OPTIONS: IncomeRange[] = ["under_25k", "25k_50k", "50k_75k", "over_75k"];

export default function ProfileScreen() {
  const colors = useColors();
  const { profile, updateProfile } = useProfile();
  const { clearAll, conversations } = useConversations();

  const [age, setAge] = useState(profile.age);
  const [state, setState] = useState(profile.state);
  const [income, setIncome] = useState<IncomeRange>(profile.income);
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    await updateProfile({ age, state, income });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearHistory = () => {
    if (Platform.OS === "web") {
      clearAll();
      return;
    }
    Alert.alert(
      "Clear All History",
      "This will permanently delete all your past conversations.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            clearAll();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Your info helps us personalize answers
          </Text>
        </View>

        {/* Profile Card */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Your Info</Text>

          {/* Age */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.muted }]}>Age</Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.foreground,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
              value={age}
              onChangeText={setAge}
              placeholder="e.g. 22"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              returnKeyType="done"
              maxLength={3}
            />
          </View>

          {/* State */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.muted }]}>State</Text>
            <Pressable
              onPress={() => setShowStatePicker(!showStatePicker)}
              style={({ pressed }) => [
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  justifyContent: "center",
                },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={{ color: state ? colors.foreground : colors.muted, fontSize: 16 }}>
                {state || "Select your state"}
              </Text>
            </Pressable>
            {showStatePicker && (
              <View
                style={[
                  styles.stateList,
                  { backgroundColor: colors.background, borderColor: colors.border },
                ]}
              >
                <ScrollView style={styles.stateScroll} nestedScrollEnabled>
                  {US_STATES.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => {
                        setState(s);
                        setShowStatePicker(false);
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                      }}
                      style={({ pressed }) => [
                        styles.stateItem,
                        { borderBottomColor: colors.border },
                        s === state && { backgroundColor: colors.primary + "15" },
                        pressed && { opacity: 0.7 },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          color: s === state ? colors.primary : colors.foreground,
                        }}
                      >
                        {s}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Income */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.muted }]}>Income Range</Text>
            <View style={styles.incomeGrid}>
              {INCOME_OPTIONS.map((opt) => (
                <Pressable
                  key={opt}
                  onPress={() => {
                    setIncome(opt);
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.incomeOption,
                    {
                      backgroundColor: income === opt ? colors.primary : colors.background,
                      borderColor: income === opt ? colors.primary : colors.border,
                    },
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: income === opt ? "#FFFFFF" : colors.foreground,
                    }}
                  >
                    {INCOME_LABELS[opt]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Save Button */}
          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              { backgroundColor: saved ? colors.success : colors.primary },
              pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
            ]}
          >
            {saved ? (
              <View style={styles.savedRow}>
                <MaterialIcons name="check-circle" size={18} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>Saved!</Text>
              </View>
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </Pressable>
        </View>

        {/* Settings Card */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Settings</Text>

          {/* Clear History */}
          <Pressable
            onPress={handleClearHistory}
            style={({ pressed }) => [
              styles.settingsRow,
              { borderBottomColor: colors.border },
              pressed && { opacity: 0.7 },
            ]}
          >
            <View style={styles.settingsRowLeft}>
              <MaterialIcons name="delete-outline" size={22} color={colors.error} />
              <Text style={[styles.settingsLabel, { color: colors.error }]}>
                Clear Conversation History
              </Text>
            </View>
            <Text style={[styles.settingsMeta, { color: colors.muted }]}>
              {conversations.length} chats
            </Text>
          </Pressable>
        </View>

        {/* About */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>About</Text>
          <Text style={[styles.aboutText, { color: colors.muted }]}>
            Adulting AI helps Gen Z and young adults navigate real-life challenges with clear,
            personalized, step-by-step guidance. No jargon, no judgment.
          </Text>
          <Text style={[styles.versionText, { color: colors.muted }]}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 16,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  stateList: {
    borderWidth: 1,
    borderRadius: 10,
    marginTop: 4,
    maxHeight: 180,
    overflow: "hidden",
  },
  stateScroll: {
    maxHeight: 180,
  },
  stateItem: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 0.5,
  },
  incomeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  incomeOption: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: "45%",
    alignItems: "center",
    flexGrow: 1,
  },
  saveButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  settingsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  settingsRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  settingsLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  settingsMeta: {
    fontSize: 14,
  },
  aboutText: {
    fontSize: 15,
    lineHeight: 22,
  },
  versionText: {
    fontSize: 13,
  },
});
