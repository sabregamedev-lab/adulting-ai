import { useCallback, useEffect, useState } from "react";
import {
  Text,
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useProfile } from "@/lib/profile-context";
import { useAuth } from "@/hooks/use-auth";
import {
  TOPIC_CATEGORIES,
  QUICK_QUESTIONS,
  FEATURED_GUIDES,
  TRENDING_TOPICS,
} from "@/lib/types";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { profile, loading } = useProfile();
  const { user, isAuthenticated } = useAuth({ autoFetch: true });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !loading && !profile.onboardingComplete) {
      router.replace("/onboarding");
    }
  }, [mounted, loading, profile.onboardingComplete]);

  const navigateToChat = useCallback(
    (question: string, category?: string) => {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      router.push({
        pathname: "/chat",
        params: { question, category: category || "general" },
      });
    },
    [router]
  );

  if (loading || !mounted) {
    return (
      <ScreenContainer>
        <View style={styles.loadingContainer}>
          <View style={[styles.skeletonHero, { backgroundColor: colors.border }]} />
          <View style={styles.skeletonRow}>
            <View style={[styles.skeletonChip, { backgroundColor: colors.border }]} />
            <View style={[styles.skeletonChip, { backgroundColor: colors.border }]} />
            <View style={[styles.skeletonChip, { backgroundColor: colors.border }]} />
          </View>
          <View style={styles.skeletonRow}>
            <View style={[styles.skeletonCard, { backgroundColor: colors.border }]} />
            <View style={[styles.skeletonCard, { backgroundColor: colors.border }]} />
          </View>
          <Text style={[styles.loadingText, { color: colors.muted }]}>Loading your feed...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!profile.onboardingComplete) {
    return null;
  }

  const displayName = isAuthenticated && user?.name
    ? user.name.split(" ")[0]
    : profile.name || (profile.age ? "there" : "there");

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header with Gradient */}
        <LinearGradient
          colors={[colors.primary, colors.primary + "CC", colors.primary + "66"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
        >
          <View style={styles.heroContent}>
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroGreeting}>Hey {displayName}! 👋</Text>
                <Text style={styles.heroTagline}>What adulting thing can I help with?</Text>
              </View>
              {isAuthenticated ? (
                <View style={[styles.avatarCircle, { backgroundColor: "rgba(255,255,255,0.25)" }]}>
                  <Text style={styles.avatarText}>
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Search Bar */}
            <Pressable
              onPress={() => navigateToChat("")}
              style={({ pressed }) => [
                styles.searchBar,
                pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
              ]}
            >
              <MaterialIcons name="search" size={20} color="#6C5CE7" />
              <Text style={styles.searchPlaceholder}>Ask me anything...</Text>
            </Pressable>
          </View>
        </LinearGradient>

        {/* Quick Questions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Questions</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsContainer}
          >
            {QUICK_QUESTIONS.map((q) => (
              <Pressable
                key={q}
                onPress={() => navigateToChat(q)}
                style={({ pressed }) => [
                  styles.chip,
                  { backgroundColor: colors.highlight, borderColor: colors.border },
                  pressed && { transform: [{ scale: 0.96 }], opacity: 0.8 },
                ]}
              >
                <Text style={[styles.chipText, { color: colors.primary }]} numberOfLines={1}>{q}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Featured Guides */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Featured Guides</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.guidesContainer}
          >
            {FEATURED_GUIDES.map((guide) => (
              <Pressable
                key={guide.id}
                onPress={() => navigateToChat(guide.prompt, guide.category)}
                style={({ pressed }) => [
                  styles.guideCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  pressed && { transform: [{ scale: 0.97 }], opacity: 0.85 },
                ]}
              >
                <Text style={styles.guideEmoji}>{guide.emoji}</Text>
                <Text style={[styles.guideTitle, { color: colors.foreground }]} numberOfLines={1}>
                  {guide.title}
                </Text>
                <Text style={[styles.guideSubtitle, { color: colors.muted }]} numberOfLines={2}>
                  {guide.subtitle}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Trending Topics */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Trending Topics</Text>
          <View style={styles.trendingGrid}>
            {TRENDING_TOPICS.map((topic) => (
              <Pressable
                key={topic.id}
                onPress={() => navigateToChat(topic.prompt, topic.category)}
                style={({ pressed }) => [
                  styles.trendingCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  pressed && { transform: [{ scale: 0.97 }], opacity: 0.85 },
                ]}
              >
                <View style={styles.trendingHeader}>
                  <Text style={styles.trendingEmoji}>{topic.emoji}</Text>
                  <View style={[styles.trendingBadge, { backgroundColor: colors.primary + "12" }]}>
                    <Text style={[styles.trendingBadgeText, { color: colors.primary }]}>Hot</Text>
                  </View>
                </View>
                <Text style={[styles.trendingTitle, { color: colors.foreground }]}>
                  {topic.title}
                </Text>
                <Text style={[styles.trendingSubtitle, { color: colors.muted }]} numberOfLines={2}>
                  {topic.subtitle}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Topic Categories Grid */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Browse Topics</Text>
          <View style={styles.categoriesGrid}>
            {TOPIC_CATEGORIES.map((cat) => (
              <Pressable
                key={cat.id}
                onPress={() => navigateToChat(cat.samplePrompt, cat.id)}
                style={({ pressed }) => [
                  styles.categoryCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  pressed && { transform: [{ scale: 0.97 }], opacity: 0.8 },
                ]}
              >
                <View style={[styles.categoryIconBg, { backgroundColor: cat.color + "18" }]}>
                  <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                </View>
                <Text style={[styles.categoryLabel, { color: colors.foreground }]}>
                  {cat.label}
                </Text>
                <Text
                  style={[styles.categoryDesc, { color: colors.muted }]}
                  numberOfLines={2}
                >
                  {cat.description}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Auth CTA if not logged in */}
        {!isAuthenticated && (
          <View style={styles.section}>
            <Pressable
              onPress={() => router.push("/login" as any)}
              style={({ pressed }) => [
                styles.authCta,
                { backgroundColor: colors.highlight, borderColor: colors.primary + "30" },
                pressed && { opacity: 0.8 },
              ]}
            >
              <MaterialIcons name="person-add" size={24} color={colors.primary} />
              <View style={styles.authCtaText}>
                <Text style={[styles.authCtaTitle, { color: colors.foreground }]}>
                  Create an account
                </Text>
                <Text style={[styles.authCtaSubtitle, { color: colors.muted }]}>
                  Save your conversations and sync across devices
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.muted} />
            </Pressable>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
  },
  loadingText: {
    fontSize: 16,
  },
  skeletonHero: {
    width: "100%",
    height: 140,
    borderRadius: 24,
    opacity: 0.35,
  },
  skeletonRow: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  skeletonChip: {
    height: 36,
    flex: 1,
    borderRadius: 18,
    opacity: 0.3,
  },
  skeletonCard: {
    height: 110,
    flex: 1,
    borderRadius: 18,
    opacity: 0.25,
  },
  heroGradient: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: 20,
  },
  heroContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 16,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroGreeting: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  heroTagline: {
    fontSize: 15,
    color: "rgba(255,255,255,0.85)",
    lineHeight: 22,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  searchPlaceholder: {
    fontSize: 16,
    color: "#9CA3AF",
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
  chipsContainer: {
    paddingHorizontal: 20,
    gap: 10,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  guidesContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  guideCard: {
    width: 180,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  guideEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 20,
  },
  guideSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  trendingGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 12,
  },
  trendingCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    width: "47%",
    flexGrow: 1,
    gap: 8,
  },
  trendingHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  trendingEmoji: {
    fontSize: 24,
  },
  trendingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  trendingBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  trendingTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  trendingSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 12,
  },
  categoryCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    width: "47%",
    flexGrow: 1,
    gap: 8,
  },
  categoryIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryEmoji: {
    fontSize: 22,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  categoryDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  authCta: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  authCtaText: {
    flex: 1,
  },
  authCtaTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  authCtaSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
});
