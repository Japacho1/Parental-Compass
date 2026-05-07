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
import { useApp } from "@/contexts/AppContext";
import { generateVaccineSchedule } from "@/data/weeklyData";

export default function AddBabyScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { addBaby } = useApp();

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "unknown">("unknown");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [error, setError] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const validateDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date);

  const handleSave = async () => {
    setError("");
    if (!name.trim()) { setError("Baby name is required"); return; }
    if (!birthDate.trim() || !validateDate(birthDate)) {
      setError("Enter a valid birth date (YYYY-MM-DD)");
      return;
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const vaccineRecords = generateVaccineSchedule(birthDate);

    await addBaby({
      id,
      name: name.trim(),
      birthDate,
      gender,
      weightRecords: weight ? [{ date: birthDate, weight: parseFloat(weight), unit: "kg" }] : [],
      heightRecords: height ? [{ date: birthDate, height: parseFloat(height), unit: "cm" }] : [],
      vaccineRecords,
      feedingRecords: [],
      sleepRecords: [],
      milestones: [],
      medicalNotes: [],
    });

    router.back();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 40 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Add Baby Profile</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.form}>
        <View style={[styles.avatarCenter, { backgroundColor: colors.secondary }]}>
          <Ionicons name="happy" size={64} color={colors.primary} />
        </View>

        <Field label="Baby's Name" colors={colors}>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.card }]}
            placeholder="Enter name"
            placeholderTextColor={colors.mutedForeground}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </Field>

        <Field label="Date of Birth" colors={colors}>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.card }]}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.mutedForeground}
            value={birthDate}
            onChangeText={setBirthDate}
            keyboardType="numbers-and-punctuation"
          />
        </Field>

        <Field label="Gender" colors={colors}>
          <View style={styles.genderRow}>
            {(["male", "female", "unknown"] as const).map((g) => (
              <TouchableOpacity
                key={g}
                style={[
                  styles.genderBtn,
                  {
                    backgroundColor: gender === g ? colors.primary : colors.card,
                    borderColor: gender === g ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setGender(g)}
              >
                <Ionicons
                  name={g === "male" ? "male" : g === "female" ? "female" : "help-circle-outline"}
                  size={18}
                  color={gender === g ? colors.primaryForeground : colors.foreground}
                />
                <Text
                  style={[
                    styles.genderLabel,
                    { color: gender === g ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  {g === "male" ? "Boy" : g === "female" ? "Girl" : "Unknown"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Field>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field label="Birth Weight (kg)" colors={colors}>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.card }]}
                placeholder="e.g. 3.2"
                placeholderTextColor={colors.mutedForeground}
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Birth Height (cm)" colors={colors}>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.card }]}
                placeholder="e.g. 50"
                placeholderTextColor={colors.mutedForeground}
                value={height}
                onChangeText={setHeight}
                keyboardType="decimal-pad"
              />
            </Field>
          </View>
        </View>

        <View style={[styles.vaccineBanner, { backgroundColor: colors.accent + "18", borderColor: colors.accent + "40" }]}>
          <Ionicons name="shield-checkmark" size={20} color={colors.accent} />
          <Text style={[styles.vaccineBannerText, { color: colors.foreground }]}>
            A full vaccine schedule will be automatically generated based on the birth date.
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
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save Baby Profile</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function Field({ label, colors, children }: {
  label: string;
  colors: ReturnType<typeof useColors>;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 8 },
  backBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  form: { paddingHorizontal: 20, paddingTop: 16, gap: 20 },
  avatarCenter: { width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center", alignSelf: "center" },
  fieldGroup: { gap: 8 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  input: { height: 52, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, fontSize: 16, fontFamily: "Inter_400Regular" },
  genderRow: { flexDirection: "row", gap: 10 },
  genderBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5 },
  genderLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  row: { flexDirection: "row", gap: 12 },
  vaccineBanner: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  vaccineBannerText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  errorText: { fontSize: 14, fontFamily: "Inter_400Regular", flex: 1 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, height: 56, borderRadius: 16 },
  saveBtnText: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
});
