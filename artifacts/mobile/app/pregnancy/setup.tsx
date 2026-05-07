import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp, calculateDueDate } from "@/contexts/AppContext";

export default function PregnancySetupScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { pregnancies, addPregnancy, updatePregnancy } = useApp();

  const existingActive = pregnancies.find((p) => p.isActive);

  const [lmpDate, setLmpDate] = useState(existingActive?.lmpDate ?? "");
  const [error, setError] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const validateDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date);

  const getDueDate = () => {
    if (!validateDate(lmpDate)) return null;
    return calculateDueDate(lmpDate);
  };

  const previewDue = getDueDate();

  const handleSave = async () => {
    setError("");
    if (!validateDate(lmpDate)) {
      setError("Enter a valid date (YYYY-MM-DD)");
      return;
    }

    const due = calculateDueDate(lmpDate);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (existingActive) {
      await updatePregnancy(existingActive.id, {
        lmpDate,
        dueDate: due.toISOString().split("T")[0] ?? "",
      });
    } else {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      await addPregnancy({
        id,
        lmpDate,
        dueDate: due.toISOString().split("T")[0] ?? "",
        isActive: true,
      });
    }

    router.back();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {existingActive ? "Update Pregnancy" : "Track Pregnancy"}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        <View style={[styles.heroCard, { backgroundColor: colors.secondary }]}>
          <Ionicons name="heart" size={48} color={colors.primary} />
          <Text style={[styles.heroTitle, { color: colors.foreground }]}>
            When did your last period start?
          </Text>
          <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
            We'll calculate your estimated due date and track your pregnancy week by week.
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Last Menstrual Period (LMP)</Text>
          <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Ionicons name="calendar-outline" size={20} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="YYYY-MM-DD (e.g. 2025-01-15)"
              placeholderTextColor={colors.mutedForeground}
              value={lmpDate}
              onChangeText={setLmpDate}
              keyboardType="numbers-and-punctuation"
            />
          </View>
        </View>

        {previewDue && (
          <View style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.previewRow}>
              <Ionicons name="calendar" size={20} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.previewLabel, { color: colors.mutedForeground }]}>Estimated Due Date</Text>
                <Text style={[styles.previewValue, { color: colors.foreground }]}>
                  {previewDue.toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
              </View>
            </View>
            <View style={[styles.previewDivider, { backgroundColor: colors.border }]} />
            <View style={styles.previewRow}>
              <Ionicons name="time-outline" size={20} color={colors.accent} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.previewLabel, { color: colors.mutedForeground }]}>Days Remaining</Text>
                <Text style={[styles.previewValue, { color: colors.foreground }]}>
                  {Math.max(0, Math.ceil((previewDue.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} days
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={[styles.infoBox, { backgroundColor: colors.accent + "18", borderColor: colors.accent + "40" }]}>
          <Ionicons name="information-circle-outline" size={20} color={colors.accent} />
          <Text style={[styles.infoText, { color: colors.foreground }]}>
            Due date is calculated as 280 days (40 weeks) from your last menstrual period. Your healthcare provider may adjust this based on ultrasound findings.
          </Text>
        </View>

        {error ? (
          <View style={[styles.errorBox, { backgroundColor: "#FFF0EE", borderColor: colors.destructive }]}>
            <Ionicons name="alert-circle" size={16} color={colors.destructive} />
            <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Ionicons name="heart" size={20} color={colors.primaryForeground} />
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            {existingActive ? "Update Pregnancy" : "Start Tracking"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 8 },
  backBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 20, gap: 20 },
  heroCard: { borderRadius: 20, padding: 24, alignItems: "center", gap: 12 },
  heroTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center" },
  heroSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  field: { gap: 8 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  inputRow: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  input: { flex: 1, fontSize: 16, fontFamily: "Inter_400Regular" },
  previewCard: { borderRadius: 16, padding: 18, borderWidth: 1, gap: 14 },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  previewLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  previewValue: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginTop: 2 },
  previewDivider: { height: 1 },
  infoBox: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  infoText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  errorText: { fontSize: 14, fontFamily: "Inter_400Regular", flex: 1 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, height: 56, borderRadius: 16 },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
});
