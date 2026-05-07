import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";
import { useApp, calculateWeekFromLmp, getDaysUntilDue } from "@/contexts/AppContext";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { user, babies, pregnancies } = useApp();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const activePregnancy = pregnancies.find((p) => p.isActive);
  const currentWeek = activePregnancy ? calculateWeekFromLmp(activePregnancy.lmpDate) : null;
  const daysLeft = activePregnancy ? getDaysUntilDue(activePregnancy.dueDate) : null;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const quickActions = [
    { icon: "add-circle" as const, label: "Add Baby", color: "#E8637A", onPress: () => router.push("/baby/add") },
    { icon: "heart" as const, label: "Pregnancy", color: "#F07A8E", onPress: () => router.push("/(tabs)/pregnancy") },
    { icon: "medical" as const, label: "Vaccine", color: "#5BB8A6", onPress: () => router.push("/(tabs)/health") },
    { icon: "sparkles" as const, label: "AI Chat", color: "#7B6CF6", onPress: () => router.push("/(tabs)/chat") },
    { icon: "alert-circle" as const, label: "Emergency", color: "#E84545", onPress: () => router.push("/emergency") },
    { icon: "settings" as const, label: "Settings", color: "#9B7B7F", onPress: () => router.push("/settings") },
  ];

  const tips = [
    "Drink at least 8 glasses of water today",
    "Take your prenatal vitamins",
    "Gentle stretching helps with back pain",
    "Track your baby's movements daily",
    "Get 7-9 hours of sleep when possible",
  ];
  const dailyTip = tips[new Date().getDay() % tips.length];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[colors.secondary, colors.background]}
        style={[styles.header, { paddingTop: topInset + 16 }]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>{greeting()},</Text>
            <Text style={[styles.userName, { color: colors.foreground }]}>
              {user?.name ?? "Mama"} 
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.notifBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push("/settings")}
          >
            <Ionicons name="notifications-outline" size={22} color={colors.foreground} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {activePregnancy && currentWeek ? (
          <TouchableOpacity
            style={[styles.pregnancyCard, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/pregnancy")}
            activeOpacity={0.9}
          >
            <View style={styles.pregnancyCardInner}>
              <View>
                <Text style={styles.pregnancyLabel}>Current Pregnancy</Text>
                <Text style={styles.pregnancyWeek}>Week {currentWeek}</Text>
                <Text style={styles.pregnancyDays}>
                  {daysLeft !== null && daysLeft > 0 ? `${daysLeft} days until due date` : "Due date reached!"}
                </Text>
              </View>
              <View style={styles.weekCircle}>
                <Text style={styles.weekCircleNum}>{currentWeek}</Text>
                <Text style={styles.weekCircleLabel}>wks</Text>
              </View>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${(currentWeek / 40) * 100}%` }]} />
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.addPregnancyCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}
            onPress={() => router.push("/pregnancy/setup")}
          >
            <Ionicons name="heart-outline" size={28} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.addCardTitle, { color: colors.foreground }]}>Track Your Pregnancy</Text>
              <Text style={[styles.addCardSub, { color: colors.mutedForeground }]}>Add your due date to get started</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}

        {babies.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>My Babies</Text>
              <TouchableOpacity onPress={() => router.push("/(tabs)/babies")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.babyScroll}>
              {babies.slice(0, 5).map((baby) => {
                const ageMs = Date.now() - new Date(baby.birthDate).getTime();
                const ageWeeks = Math.floor(ageMs / (1000 * 60 * 60 * 24 * 7));
                const ageMonths = Math.floor(ageMs / (1000 * 60 * 60 * 24 * 30.4));
                const ageStr = ageMonths >= 1 ? `${ageMonths}mo` : `${ageWeeks}w`;
                return (
                  <TouchableOpacity
                    key={baby.id}
                    style={[styles.babyChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => router.push(`/baby/${baby.id}`)}
                  >
                    <View style={[styles.babyAvatar, { backgroundColor: baby.gender === "male" ? "#EBF5FF" : "#FFF0F5" }]}>
                      <Ionicons
                        name="happy"
                        size={28}
                        color={baby.gender === "male" ? "#4A90D9" : "#E8637A"}
                      />
                    </View>
                    <Text style={[styles.babyName, { color: colors.foreground }]}>{baby.name}</Text>
                    <Text style={[styles.babyAge, { color: colors.mutedForeground }]}>{ageStr}</Text>
                  </TouchableOpacity>
                );
              })}
              <TouchableOpacity
                style={[styles.addBabyChip, { borderColor: colors.border }]}
                onPress={() => router.push("/baby/add")}
              >
                <Ionicons name="add" size={28} color={colors.primary} />
                <Text style={[styles.babyName, { color: colors.primary }]}>Add</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={[styles.quickItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={action.onPress}
                activeOpacity={0.8}
              >
                <View style={[styles.quickIcon, { backgroundColor: `${action.color}18` }]}>
                  <Ionicons name={action.icon} size={26} color={action.color} />
                </View>
                <Text style={[styles.quickLabel, { color: colors.foreground }]}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.tipCard, { backgroundColor: colors.accent + "18", borderColor: colors.accent + "40" }]}>
          <View style={styles.tipHeader}>
            <Ionicons name="bulb" size={18} color={colors.accent} />
            <Text style={[styles.tipTitle, { color: colors.accent }]}>Daily Tip</Text>
          </View>
          <Text style={[styles.tipText, { color: colors.foreground }]}>{dailyTip}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 24 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  greeting: { fontSize: 14, fontFamily: "Inter_400Regular" },
  userName: { fontSize: 26, fontFamily: "Inter_700Bold", marginTop: 2 },
  notifBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  content: { paddingHorizontal: 20, gap: 20 },
  pregnancyCard: { borderRadius: 20, padding: 20 },
  pregnancyCardInner: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  pregnancyLabel: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular" },
  pregnancyWeek: { color: "#fff", fontSize: 28, fontFamily: "Inter_700Bold", marginTop: 2 },
  pregnancyDays: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  weekCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  weekCircleNum: { color: "#fff", fontSize: 28, fontFamily: "Inter_700Bold" },
  weekCircleLabel: { color: "rgba(255,255,255,0.8)", fontSize: 11, fontFamily: "Inter_400Regular" },
  progressBarBg: { height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.3)" },
  progressBarFill: { height: 6, borderRadius: 3, backgroundColor: "#fff" },
  addPregnancyCard: { flexDirection: "row", alignItems: "center", gap: 16, padding: 18, borderRadius: 18, borderWidth: 1.5, borderStyle: "dashed" },
  addCardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  addCardSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  section: { gap: 14 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 14, fontFamily: "Inter_500Medium" },
  babyScroll: { marginHorizontal: -20, paddingHorizontal: 20 },
  babyChip: { alignItems: "center", padding: 14, borderRadius: 16, borderWidth: 1, marginRight: 12, width: 96 },
  babyAvatar: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  babyName: { fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  babyAge: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBabyChip: { alignItems: "center", justifyContent: "center", padding: 14, borderRadius: 16, borderWidth: 1.5, borderStyle: "dashed", marginRight: 12, width: 96 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  quickItem: { width: "30%", alignItems: "center", padding: 16, borderRadius: 16, borderWidth: 1, flexGrow: 1 },
  quickIcon: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  quickLabel: { fontSize: 12, fontFamily: "Inter_500Medium", textAlign: "center" },
  tipCard: { borderRadius: 16, padding: 18, borderWidth: 1, marginBottom: 8 },
  tipHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  tipTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  tipText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
});
