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
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

type Tab = "vaccines" | "growth" | "records";

export default function HealthScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { babies } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("vaccines");
  const [selectedBabyIdx, setSelectedBabyIdx] = useState(0);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const tabs: { key: Tab; label: string; icon: React.ComponentProps<typeof Ionicons>["name"] }[] = [
    { key: "vaccines", label: "Vaccines", icon: "shield-checkmark-outline" },
    { key: "growth", label: "Growth", icon: "trending-up-outline" },
    { key: "records", label: "Records", icon: "document-text-outline" },
  ];

  const selectedBaby = babies[selectedBabyIdx];

  const upcomingVaccines = selectedBaby?.vaccineRecords.filter((v) => v.status === "upcoming") ?? [];
  const completedVaccines = selectedBaby?.vaccineRecords.filter((v) => v.status === "completed") ?? [];
  const overdueVaccines = selectedBaby?.vaccineRecords.filter((v) => v.status === "missed") ?? [];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Health Hub</Text>
        <TouchableOpacity
          style={[styles.emergencyBtn, { backgroundColor: "#FFEEEE", borderColor: "#FFD0D0" }]}
          onPress={() => router.push("/emergency")}
        >
          <Ionicons name="alert-circle" size={18} color={colors.destructive} />
          <Text style={[styles.emergencyText, { color: colors.destructive }]}>Emergency</Text>
        </TouchableOpacity>
      </View>

      {babies.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.babyTabs}>
          {babies.map((baby, idx) => (
            <TouchableOpacity
              key={baby.id}
              style={[
                styles.babyTab,
                {
                  backgroundColor: idx === selectedBabyIdx ? colors.primary : colors.card,
                  borderColor: idx === selectedBabyIdx ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setSelectedBabyIdx(idx)}
            >
              <Text
                style={[
                  styles.babyTabText,
                  { color: idx === selectedBabyIdx ? colors.primaryForeground : colors.foreground },
                ]}
              >
                {baby.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <View style={[styles.tabBar, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && { backgroundColor: colors.card },
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon}
              size={18}
              color={activeTab === tab.key ? colors.primary : colors.mutedForeground}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: activeTab === tab.key ? colors.primary : colors.mutedForeground },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {babies.length === 0 ? (
          <View style={styles.noBaby}>
            <Ionicons name="happy-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.noBabyText, { color: colors.mutedForeground }]}>
              Add a baby profile to track health records
            </Text>
            <TouchableOpacity
              style={[styles.addBabyBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/baby/add")}
            >
              <Text style={[styles.addBabyBtnText, { color: colors.primaryForeground }]}>Add Baby</Text>
            </TouchableOpacity>
          </View>
        ) : activeTab === "vaccines" ? (
          <VaccinesTab
            upcoming={upcomingVaccines}
            completed={completedVaccines}
            overdue={overdueVaccines}
            baby={selectedBaby!}
            colors={colors}
            router={router}
          />
        ) : activeTab === "growth" ? (
          <GrowthTab baby={selectedBaby!} colors={colors} />
        ) : (
          <RecordsTab baby={selectedBaby!} colors={colors} />
        )}
      </View>
    </ScrollView>
  );
}

function VaccinesTab({ upcoming, completed, overdue, baby, colors, router }: {
  upcoming: ReturnType<typeof useApp>["babies"][0]["vaccineRecords"];
  completed: ReturnType<typeof useApp>["babies"][0]["vaccineRecords"];
  overdue: ReturnType<typeof useApp>["babies"][0]["vaccineRecords"];
  baby: ReturnType<typeof useApp>["babies"][0];
  colors: ReturnType<typeof useColors>;
  router: ReturnType<typeof useRouter>;
}) {
  return (
    <View style={{ gap: 20 }}>
      <View style={styles.vacSummaryRow}>
        <SummaryCard label="Completed" count={completed.length} color="#5BB8A6" icon="checkmark-circle" colors={colors} />
        <SummaryCard label="Upcoming" count={upcoming.length} color="#F5A623" icon="time" colors={colors} />
        <SummaryCard label="Missed" count={overdue.length} color="#E84545" icon="close-circle" colors={colors} />
      </View>

      <TouchableOpacity
        style={[styles.babyDetailBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
        onPress={() => router.push(`/baby/${baby.id}`)}
      >
        <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
        <Text style={[styles.babyDetailBtnText, { color: colors.primary }]}>
          View Full Vaccine Schedule for {baby.name}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={colors.primary} />
      </TouchableOpacity>

      {overdue.length > 0 && (
        <Section title="Overdue Vaccines" color="#E84545" colors={colors}>
          {overdue.slice(0, 3).map((v) => (
            <VaccineRow key={v.id} vaccine={v} color="#E84545" colors={colors} />
          ))}
        </Section>
      )}

      {upcoming.length > 0 && (
        <Section title="Upcoming Vaccines" color="#F5A623" colors={colors}>
          {upcoming.slice(0, 5).map((v) => (
            <VaccineRow key={v.id} vaccine={v} color="#F5A623" colors={colors} />
          ))}
        </Section>
      )}
    </View>
  );
}

function SummaryCard({ label, count, color, icon, colors }: {
  label: string; count: number; color: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.sumCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={[styles.sumCount, { color: colors.foreground }]}>{count}</Text>
      <Text style={[styles.sumLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function Section({ title, color, colors, children }: {
  title: string; color: string;
  colors: ReturnType<typeof useColors>;
  children: React.ReactNode;
}) {
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionBar, { backgroundColor: color }]} />
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function VaccineRow({ vaccine, color, colors }: {
  vaccine: ReturnType<typeof useApp>["babies"][0]["vaccineRecords"][0];
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.vaccineRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.vaccineIcon, { backgroundColor: `${color}18` }]}>
        <Ionicons name="shield-checkmark-outline" size={20} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.vaccineName, { color: colors.foreground }]}>
          {vaccine.name} (Dose {vaccine.doseNumber})
        </Text>
        <Text style={[styles.vaccineDate, { color: colors.mutedForeground }]}>
          Due: {new Date(vaccine.scheduledDate).toLocaleDateString()}
        </Text>
      </View>
    </View>
  );
}

function GrowthTab({ baby, colors }: {
  baby: ReturnType<typeof useApp>["babies"][0];
  colors: ReturnType<typeof useColors>;
}) {
  const latestWeight = baby.weightRecords[baby.weightRecords.length - 1];
  const latestHeight = baby.heightRecords[baby.heightRecords.length - 1];

  return (
    <View style={{ gap: 16 }}>
      <View style={styles.growthRow}>
        <View style={[styles.growthCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="scale-outline" size={28} color="#5BB8A6" />
          <Text style={[styles.growthValue, { color: colors.foreground }]}>
            {latestWeight ? `${latestWeight.weight} ${latestWeight.unit}` : "—"}
          </Text>
          <Text style={[styles.growthLabel, { color: colors.mutedForeground }]}>Weight</Text>
          {latestWeight && (
            <Text style={[styles.growthDate, { color: colors.mutedForeground }]}>
              {new Date(latestWeight.date).toLocaleDateString()}
            </Text>
          )}
        </View>
        <View style={[styles.growthCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="resize-outline" size={28} color="#7B6CF6" />
          <Text style={[styles.growthValue, { color: colors.foreground }]}>
            {latestHeight ? `${latestHeight.height} ${latestHeight.unit}` : "—"}
          </Text>
          <Text style={[styles.growthLabel, { color: colors.mutedForeground }]}>Height</Text>
          {latestHeight && (
            <Text style={[styles.growthDate, { color: colors.mutedForeground }]}>
              {new Date(latestHeight.date).toLocaleDateString()}
            </Text>
          )}
        </View>
      </View>

      {baby.weightRecords.length > 0 && (
        <View style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.historyTitle, { color: colors.foreground }]}>Weight History</Text>
          {baby.weightRecords.slice(-5).reverse().map((r, i) => (
            <View key={i} style={[styles.historyRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.historyDate, { color: colors.mutedForeground }]}>
                {new Date(r.date).toLocaleDateString()}
              </Text>
              <Text style={[styles.historyValue, { color: colors.foreground }]}>
                {r.weight} {r.unit}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View style={[styles.milestonePreview, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        <Ionicons name="flag-outline" size={20} color={colors.primary} />
        <Text style={[styles.milestoneText, { color: colors.foreground }]}>
          {baby.milestones.length > 0
            ? `${baby.milestones.length} milestones recorded`
            : "No milestones yet — add baby's first achievements!"}
        </Text>
      </View>
    </View>
  );
}

function RecordsTab({ baby, colors }: {
  baby: ReturnType<typeof useApp>["babies"][0];
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={{ gap: 16 }}>
      <View style={[styles.recordCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.recordHeader}>
          <Ionicons name="nutrition-outline" size={22} color="#E8637A" />
          <Text style={[styles.recordTitle, { color: colors.foreground }]}>Feeding Records</Text>
          <Text style={[styles.recordCount, { color: colors.mutedForeground }]}>{baby.feedingRecords.length}</Text>
        </View>
        {baby.feedingRecords.length === 0 ? (
          <Text style={[styles.recordEmpty, { color: colors.mutedForeground }]}>No feedings recorded</Text>
        ) : (
          baby.feedingRecords.slice(-3).reverse().map((f) => (
            <View key={f.id} style={[styles.recordRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.recordRowLabel, { color: colors.foreground }]}>{f.type}</Text>
              <Text style={[styles.recordRowDate, { color: colors.mutedForeground }]}>
                {new Date(f.date).toLocaleDateString()}
              </Text>
            </View>
          ))
        )}
      </View>

      <View style={[styles.recordCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.recordHeader}>
          <Ionicons name="moon-outline" size={22} color="#7B6CF6" />
          <Text style={[styles.recordTitle, { color: colors.foreground }]}>Sleep Records</Text>
          <Text style={[styles.recordCount, { color: colors.mutedForeground }]}>{baby.sleepRecords.length}</Text>
        </View>
        {baby.sleepRecords.length === 0 ? (
          <Text style={[styles.recordEmpty, { color: colors.mutedForeground }]}>No sleep records</Text>
        ) : (
          baby.sleepRecords.slice(-3).reverse().map((s) => (
            <View key={s.id} style={[styles.recordRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.recordRowLabel, { color: colors.foreground }]}>
                {s.durationMinutes ? `${Math.floor(s.durationMinutes / 60)}h ${s.durationMinutes % 60}m` : "Active"}
              </Text>
              <Text style={[styles.recordRowDate, { color: colors.mutedForeground }]}>
                {new Date(s.startTime).toLocaleDateString()}
              </Text>
            </View>
          ))
        )}
      </View>

      {baby.medicalNotes.length > 0 && (
        <View style={[styles.recordCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.recordHeader}>
            <Ionicons name="document-text-outline" size={22} color="#5BB8A6" />
            <Text style={[styles.recordTitle, { color: colors.foreground }]}>Medical Notes</Text>
          </View>
          {baby.medicalNotes.map((note, i) => (
            <Text key={i} style={[styles.medNote, { color: colors.foreground, borderTopColor: colors.border }]}>
              {note}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  emergencyBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  emergencyText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  babyTabs: { paddingHorizontal: 20, marginBottom: 12 },
  babyTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  babyTabText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  tabBar: { flexDirection: "row", marginHorizontal: 20, borderRadius: 14, padding: 4, borderWidth: 1, marginBottom: 16 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: 10 },
  tabLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  content: { paddingHorizontal: 20 },
  noBaby: { alignItems: "center", gap: 16, paddingVertical: 60 },
  noBabyText: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
  addBabyBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  addBabyBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  vacSummaryRow: { flexDirection: "row", gap: 12 },
  sumCard: { flex: 1, alignItems: "center", padding: 16, borderRadius: 16, borderWidth: 1, gap: 6 },
  sumCount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  sumLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  babyDetailBtn: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: 14, borderWidth: 1 },
  babyDetailBtnText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  sectionBar: { width: 4, height: 18, borderRadius: 2 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  vaccineRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  vaccineIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  vaccineName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  vaccineDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  growthRow: { flexDirection: "row", gap: 12 },
  growthCard: { flex: 1, alignItems: "center", padding: 20, borderRadius: 18, borderWidth: 1, gap: 6 },
  growthValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  growthLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  growthDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  historyCard: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 4 },
  historyTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  historyRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderTopWidth: 1 },
  historyDate: { fontSize: 13, fontFamily: "Inter_400Regular" },
  historyValue: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  milestonePreview: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 14, borderWidth: 1 },
  milestoneText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  recordCard: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 4 },
  recordHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  recordTitle: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold" },
  recordCount: { fontSize: 13, fontFamily: "Inter_400Regular" },
  recordEmpty: { fontSize: 14, fontFamily: "Inter_400Regular" },
  recordRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderTopWidth: 1 },
  recordRowLabel: { fontSize: 14, fontFamily: "Inter_500Medium", textTransform: "capitalize" },
  recordRowDate: { fontSize: 13, fontFamily: "Inter_400Regular" },
  medNote: { fontSize: 14, fontFamily: "Inter_400Regular", paddingVertical: 8, borderTopWidth: 1, lineHeight: 22 },
});
