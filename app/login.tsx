import { Text, View, Pressable, StyleSheet, Platform, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { startOAuthLogin } from "@/constants/oauth";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";

export default function LoginScreen() {
  const router = useRouter();
  const colors = useColors();
  const { isAuthenticated } = useAuth({ autoFetch: true });
  const [loggingIn, setLoggingIn] = useState(false);

  if (isAuthenticated) {
    router.replace("/(tabs)");
    return null;
  }

  const handleLogin = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setLoggingIn(true);
    try {
      await startOAuthLogin();
    } catch (e) {
      console.error("Login failed:", e);
      setLoggingIn(false);
    }
  };

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <View style={styles.container}>
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: colors.surface },
            pressed && { opacity: 0.7 },
          ]}
        >
          <MaterialIcons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>

        <View style={styles.content}>
          {/* Logo area */}
          <LinearGradient
            colors={[colors.primary + "20", colors.primary + "05"]}
            style={styles.logoBg}
          >
            <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
              <MaterialIcons name="chat-bubble" size={40} color="#FFFFFF" />
            </View>
          </LinearGradient>

          <Text style={[styles.title, { color: colors.foreground }]}>Welcome to Adulting AI</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Create an account to save your conversations, sync across devices, and get personalized recommendations.
          </Text>

          {/* Benefits */}
          <View style={styles.benefits}>
            {[
              { icon: "bookmark", text: "Save & bookmark answers" },
              { icon: "sync", text: "Sync across all your devices" },
              { icon: "history", text: "Full conversation history" },
              { icon: "person", text: "Personalized to your profile" },
            ].map((item) => (
              <View key={item.text} style={styles.benefitRow}>
                <View style={[styles.benefitIcon, { backgroundColor: colors.highlight }]}>
                  <MaterialIcons name={item.icon as any} size={18} color={colors.primary} />
                </View>
                <Text style={[styles.benefitText, { color: colors.foreground }]}>{item.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Login Button */}
        <View style={styles.bottom}>
          <Pressable
            onPress={handleLogin}
            disabled={loggingIn}
            style={({ pressed }) => [
              styles.loginButton,
              { backgroundColor: colors.primary },
              pressed && { transform: [{ scale: 0.98 }], opacity: 0.9 },
              loggingIn && { opacity: 0.7 },
            ]}
          >
            {loggingIn ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <MaterialIcons name="login" size={20} color="#FFFFFF" />
                <Text style={styles.loginButtonText}>Continue with Manus</Text>
              </>
            )}
          </Pressable>

          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.skipButton,
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text style={[styles.skipText, { color: colors.muted }]}>Maybe later</Text>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 40,
  },
  logoBg: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  benefits: {
    width: "100%",
    gap: 14,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  benefitIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  benefitText: {
    fontSize: 16,
    fontWeight: "500",
  },
  bottom: {
    paddingBottom: 24,
    gap: 12,
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
  skipButton: {
    alignItems: "center",
    paddingVertical: 12,
  },
  skipText: {
    fontSize: 15,
  },
});
