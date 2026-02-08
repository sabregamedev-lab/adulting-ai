import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Platform } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useProfile } from "@/lib/profile-context";
import { US_STATES, INCOME_LABELS, IncomeRange } from "@/lib/types";
import * as Haptics from "expo-haptics";

const INCOME_OPTIONS: IncomeRange[] = ["under_25k", "25k_50k", "50k_75k", "over_75k"];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile, updateProfile, completeOnboarding } = useProfile();

  const [age, setAge] = useState(profile.age);
  const [state, setState] = useState(profile.state);
  const [income, setIncome] = useState<IncomeRange>(profile.income);
  const [showStatePicker, setShowStatePicker] = useState(false);

  const handleSave = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    await updateProfile({ age, state, income });
    await completeOnboarding();
    router.replace("/(tabs)");
  };

  const handleSkip = async () => {
    await completeOnboarding();
    router.replace("/(tabs)");
  };

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Tell us about you</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            This helps us give you personalized answers. You can change this later.
          </Text>
        </View>

        <View style={styles.form}>
          {/* Age */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>How old are you?</Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.foreground,
                  backgroundColor: colors.surface,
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
            <Text style={[styles.label, { color: colors.foreground }]}>What state do you live in?</Text>
            <Pressable
              onPress={() => setShowStatePicker(!showStatePicker)}
              style={({ pressed }) => [
                styles.input,
                {
                  backgroundColor: colors.surface,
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
              <View style={[styles.stateList, { backgroundColor: colors.surface, borderColor: colors.border }]}>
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
                        style={[
                          styles.stateText,
                          { color: s === state ? colors.primary : colors.foreground },
                        ]}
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
            <Text style={[styles.label, { color: colors.foreground }]}>Approximate income?</Text>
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
                      backgroundColor: income === opt ? colors.primary : colors.surface,
                      borderColor: income === opt ? colors.primary : colors.border,
                    },
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Text
                    style={[
                      styles.incomeText,
                      { color: income === opt ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {INCOME_LABELS[opt]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.buttons}>
          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              { backgroundColor: colors.primary },
              pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
            ]}
          >
            <Text style={styles.saveButtonText}>Save & Continue</Text>
          </Pressable>

          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => [pressed && { opacity: 0.6 }]}
          >
            <Text style={[styles.skipText, { color: colors.muted }]}>Skip for now</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  form: {
    gap: 24,
    flex: 1,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  stateList: {
    borderWidth: 1,
    borderRadius: 12,
    marginTop: 4,
    maxHeight: 200,
    overflow: "hidden",
  },
  stateScroll: {
    maxHeight: 200,
  },
  stateItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  stateText: {
    fontSize: 16,
  },
  incomeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  incomeOption: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: "45%",
    alignItems: "center",
    flexGrow: 1,
  },
  incomeText: {
    fontSize: 15,
    fontWeight: "500",
  },
  buttons: {
    marginTop: 32,
    gap: 16,
    alignItems: "center",
  },
  saveButton: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  skipText: {
    fontSize: 16,
    fontWeight: "500",
  },
});
