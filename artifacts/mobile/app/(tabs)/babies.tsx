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
import { useColors } from "@/hooks/useColors";
import { useApp, type BabyProfile } from "@/contexts/AppContext";

function getBabyAge(birthDate: string): string {
  const birth = new Date(birthDate);
  const now = new Date();
  const diffMs = now.getTime() - birth.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const months = Math.floor(days / 30.4);
  const years = Math.floor(months / 12);
  if (years >= 1) return `${years}y ${months % 12}mo`;
  if (months >= 1) return `${months} month${months > 1 ? "s" : ""} old`;
  const weeks = Math.floor(days / 7);
  if (weeks >= 1) return `${weeks} week${weeks > 1 ? "s" : ""} old`;
  return `${days} day${days !== 1 ? "s" : ""} old`;
}

function BabyCard({ baby, onPress }: { baby: BabyProfile; onPress: () => void }) {
  const colors = useColors();
  const isMale = baby.gender === "male";
  const themeColor = isMale ? "#4A90D9" : "#E8637A";
  const themeBg = isMale ? "#EBF5FF" : "#FFF0F5";
  const latestWeight = baby.weightRecords[baby.weightRecords.length - 1];
  const upcomingVaccines = baby.vaccineRecords.filter((v) => v.status === "upcoming").length;

  return (
    <TouchableOpacity
      style={[styles.babyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.babyCardHeader}>
        <View style={[styles.avatar, { backgroundColor: themeBg }]}>
          <Ionicons name="happy" size={38} color={themeColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.babyName, { color: colors.foreground }]}>{baby.name}</Text>
          <Text style={[styles.babyAge, { color: colors.mutedForeground }]}>{getBabyAge(baby.birthDate)}</Text>
          <View style={styles.genderBadge}>
            <Ionicons
              name={isMale ? "male" : "female"}
              size={12}
              color={themeColor}
            />
            <Text style={[styles.genderText, { color: themeColor }]}>
              {baby.gender === "male" ? "Boy" : baby.gender === "female" ? "Girl" : "Unknown"}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.mutedForeground} />
      </View>

      <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
        <Stat
          icon="scale-outline"
          label="Weight"
          value={latestWeight ? `${latestWeight.weight}${latestWeight.unit}` : "—"}
          color="#5BB8A6"
          colors={colors}
        />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <Stat
          icon="nutrition-outline"
          label="Feedings"
          value={`${baby.feedingRecords.length}`}
          color="#E8637A"
          colors={colors}
        />
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <Stat
          icon="shield-checkmark-outline"
          label="Vaccines"
          value={upcomingVaccines > 0 ? `${upcomingVaccines} due` : "Up to date"}
          color={upcomingVaccines > 0 ? "#F5A623" : "#5BB8A6"}
          colors={colors}
        />
      </View>
    </TouchableOpacity>
  );
}

function Stat({
  icon,
  label,
  value,
  color,
  colors,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

export default function BabiesScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { babies } = useApp();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>My Babies</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/baby/add")}
        >
          <Ionicons name="add" size={22} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {babies.length === 0 ? (
          <View style={styles.empty}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.secondary }]}>
              <Ionicons name="happy-outline" size={64} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Babies Yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Add your baby's profile to start tracking their growth, health, and milestones.
            </Text>
            <TouchableOpacity
              style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/baby/add")}
            >
              <Ionicons name="add" size={20} color={colors.primaryForeground} />
              <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>Add Baby Profile</Text>
            </TouchableOpacity>
          </View>
        ) : (
          babies.map((baby) => (
            <BabyCard
              key={baby.id}
              baby={baby}
              onPress={() => router.push(`/baby/${baby.id}`)}
            />
          ))
        )}

        {babies.length > 0 && (
          <TouchableOpacity
            style={[styles.addMoreCard, { borderColor: colors.border }]}
            onPress={() => router.push("/baby/add")}
          >
            <Ionicons name="add-circle-outline" size={28} color={colors.primary} />
            <Text style={[styles.addMoreText, { color: colors.primary }]}>Add Another Baby</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  addBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 20, gap: 16 },
  babyCard: { borderRadius: 20, padding: 18, borderWidth: 1, gap: 16 },
  babyCardHeader: { flexDirection: "row", alignItems: "center", gap: 16 },
  avatar: { width: 68, height: 68, borderRadius: 34, alignItems: "center", justifyContent: "center" },
  babyName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  babyAge: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 2 },
  genderBadge: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  genderText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  statsRow: { flexDirection: "row", borderTopWidth: 1, paddingTop: 14 },
  stat: { flex: 1, alignItems: "center", gap: 4 },
  statDivider: { width: 1, height: "100%" },
  statValue: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", paddingVertical: 60, gap: 16 },
  emptyIcon: { width: 140, height: 140, borderRadius: 70, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 24 },
  emptyBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16, marginTop: 8 },
  emptyBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  addMoreCard: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, padding: 18, borderRadius: 18, borderWidth: 1.5, borderStyle: "dashed" },
  addMoreText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
