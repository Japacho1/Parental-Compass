import React, { useState } from "react";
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
import { getWeekData } from "@/data/weeklyData";
import BabySizeCard from "@/components/BabySizeCard";

export default function PregnancyScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { pregnancies } = useApp();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const activePregnancy = pregnancies.find((p) => p.isActive);
  const currentWeek = activePregnancy ? calculateWeekFromLmp(activePregnancy.lmpDate) : null;
  const daysLeft = activePregnancy ? getDaysUntilDue(activePregnancy.dueDate) : null;
  const weekData = currentWeek ? getWeekData(currentWeek) : null;

  const trimesterLabel = weekData
    ? weekData.trimester === 1
      ? "First Trimester"
      : weekData.trimester === 2
      ? "Second Trimester"
      : "Third Trimester"
    : "";

  const trimesterColor =
    weekData?.trimester === 1 ? "#E8637A" : weekData?.trimester === 2 ? "#5BB8A6" : "#7B6CF6";

  if (!activePregnancy || !currentWeek || !weekData) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topInset }]}>
        <View style={[styles.emptyHeader, { paddingTop: 20 }]}>
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Pregnancy</Text>
        </View>
        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.secondary }]}>
            <Ionicons name="heart-outline" size={60} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Track Your Pregnancy</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Add your last menstrual period or due date to start tracking your pregnancy week by week.
          </Text>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/pregnancy/setup")}
          >
            <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>Start Tracking</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[trimesterColor, colors.background]}
        style={[styles.header, { paddingTop: topInset + 16 }]}
      >
        <Text style={[styles.screenTitle, { color: "#fff" }]}>Pregnancy Tracker</Text>
        <View style={styles.weekHero}>
          <View style={styles.weekBubble}>
            <Text style={styles.weekNum}>{currentWeek}</Text>
            <Text style={styles.weekLabel}>weeks</Text>
          </View>
          <View style={styles.heroInfo}>
            <View style={styles.trimesterBadge}>
              <Text style={styles.trimesterText}>{trimesterLabel}</Text>
            </View>
            <Text style={styles.heroSize}>Baby is the size of a</Text>
            <Text style={styles.heroSizeComp}>{weekData.babySize}</Text>
            <Text style={styles.heroMeasure}>{weekData.babyLength} · {weekData.babyWeight}</Text>
            {daysLeft !== null && (
              <Text style={styles.heroDays}>
                {daysLeft > 0 ? `${daysLeft} days to go` : "Due date reached! 🎉"}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.progressSection}>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>Week {currentWeek} of 40</Text>
            <Text style={styles.progressPct}>{Math.round((currentWeek / 40) * 100)}%</Text>
          </View>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${(currentWeek / 40) * 100}%` }]} />
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <TouchableOpacity
          style={[styles.setupCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/pregnancy/setup")}
        >
          <Ionicons name="create-outline" size={18} color={colors.primary} />
          <Text style={[styles.setupCardText, { color: colors.primary }]}>Edit pregnancy details</Text>
        </TouchableOpacity>

        <BabySizeCard
          sizeComparison={weekData.sizeComparison}
          babyLength={weekData.babyLength}
          babyWeight={weekData.babyWeight}
          week={currentWeek}
          trimesterColor={trimesterColor}
        />

        <InfoSection
          title="Baby Development"
          icon="body-outline"
          color="#E8637A"
          items={weekData.development}
          colors={colors}
        />
        <InfoSection
          title="Your Body Changes"
          icon="woman-outline"
          color="#7B6CF6"
          items={weekData.motherChanges}
          colors={colors}
        />
        <InfoSection
          title="Health Tips This Week"
          icon="bulb-outline"
          color="#5BB8A6"
          items={weekData.healthTips}
          colors={colors}
        />

        <View style={[styles.dueCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Ionicons name="calendar" size={24} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.dueLabel, { color: colors.mutedForeground }]}>Estimated Due Date</Text>
            <Text style={[styles.dueDate, { color: colors.foreground }]}>
              {new Date(activePregnancy.dueDate).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function InfoSection({
  title,
  icon,
  color,
  items,
  colors,
}: {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
  items: string[];
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.infoHeader}>
        <View style={[styles.infoIconBg, { backgroundColor: `${color}18` }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <Text style={[styles.infoTitle, { color: colors.foreground }]}>{title}</Text>
      </View>
      {items.map((item, i) => (
        <View key={i} style={styles.infoRow}>
          <View style={[styles.infoBar, { backgroundColor: color }]} />
          <Text style={[styles.infoText, { color: colors.foreground }]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  emptyHeader: { paddingHorizontal: 20, marginBottom: 40 },
  screenTitle: { fontSize: 24, fontFamily: "Inter_700Bold" },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 40 },
  emptyIcon: { width: 140, height: 140, borderRadius: 70, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  emptyTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 12, textAlign: "center" },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 24, marginBottom: 32 },
  addBtn: { paddingHorizontal: 36, paddingVertical: 16, borderRadius: 16 },
  addBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  header: { paddingHorizontal: 20, paddingBottom: 28 },
  weekHero: { flexDirection: "row", alignItems: "center", gap: 20, marginTop: 16, marginBottom: 20 },
  weekBubble: { width: 90, height: 90, borderRadius: 45, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  weekNum: { color: "#fff", fontSize: 36, fontFamily: "Inter_700Bold" },
  weekLabel: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular" },
  heroInfo: { flex: 1 },
  trimesterBadge: { backgroundColor: "rgba(255,255,255,0.25)", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, alignSelf: "flex-start", marginBottom: 6 },
  trimesterText: { color: "#fff", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  heroSize: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular" },
  heroSizeComp: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold", textTransform: "capitalize" },
  heroMeasure: { color: "rgba(255,255,255,0.9)", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  heroDays: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 6 },
  progressSection: { gap: 8 },
  progressRow: { flexDirection: "row", justifyContent: "space-between" },
  progressLabel: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular" },
  progressPct: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  progressBg: { height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.3)" },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: "#fff" },
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 16 },
  setupCard: { flexDirection: "row", alignItems: "center", gap: 8, padding: 14, borderRadius: 12, borderWidth: 1 },
  setupCardText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  infoCard: { borderRadius: 18, padding: 18, borderWidth: 1, gap: 12 },
  infoHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  infoIconBg: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  infoTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  infoBar: { width: 3, height: "100%", minHeight: 18, borderRadius: 2, marginTop: 3 },
  infoText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  dueCard: { flexDirection: "row", alignItems: "center", gap: 16, padding: 18, borderRadius: 18, borderWidth: 1 },
  dueLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  dueDate: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 2 },
});
