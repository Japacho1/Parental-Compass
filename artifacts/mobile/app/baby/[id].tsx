import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp, type BabyProfile, type VaccineRecord, type FeedingRecord, type SleepRecord } from "@/contexts/AppContext";
import GrowthChart from "@/components/GrowthChart";

type DetailTab = "overview" | "vaccines" | "feeding" | "sleep" | "milestones";

export default function BabyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { babies, updateBaby, deleteBaby } = useApp();

  const baby = babies.find((b) => b.id === id);
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const [showAddWeight, setShowAddWeight] = useState(false);
  const [showAddHeight, setShowAddHeight] = useState(false);
  const [showAddFeeding, setShowAddFeeding] = useState(false);
  const [newWeight, setNewWeight] = useState("");
  const [newHeight, setNewHeight] = useState("");
  const [newFeedType, setNewFeedType] = useState<FeedingRecord["type"]>("breast");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  if (!baby) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background, paddingTop: topInset }]}>
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>Baby not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.primary }]}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isMale = baby.gender === "male";
  const themeColor = isMale ? "#4A90D9" : "#E8637A";
  const themeBg = isMale ? "#EBF5FF" : "#FFF0F5";

  const ageMs = Date.now() - new Date(baby.birthDate).getTime();
  const ageMonths = Math.floor(ageMs / (1000 * 60 * 60 * 24 * 30.4));
  const ageYears = Math.floor(ageMonths / 12);
  const ageStr = ageYears >= 1 ? `${ageYears}y ${ageMonths % 12}mo` : `${ageMonths}mo`;

  const handleAddWeight = async () => {
    if (!newWeight) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const record = { date: new Date().toISOString().split("T")[0] ?? "", weight: parseFloat(newWeight), unit: "kg" as const };
    await updateBaby(baby.id, { weightRecords: [...baby.weightRecords, record] });
    setNewWeight("");
    setShowAddWeight(false);
  };

  const handleAddHeight = async () => {
    if (!newHeight) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const record = { date: new Date().toISOString().split("T")[0] ?? "", height: parseFloat(newHeight), unit: "cm" as const };
    await updateBaby(baby.id, { heightRecords: [...baby.heightRecords, record] });
    setNewHeight("");
    setShowAddHeight(false);
  };

  const handleAddFeeding = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const record: FeedingRecord = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      type: newFeedType,
    };
    await updateBaby(baby.id, { feedingRecords: [record, ...baby.feedingRecords] });
    setShowAddFeeding(false);
  };

  const markVaccineComplete = async (vaccineId: string) => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const updated = baby.vaccineRecords.map((v) =>
      v.id === vaccineId ? { ...v, status: "completed" as const, givenDate: new Date().toISOString().split("T")[0] ?? "" } : v
    );
    await updateBaby(baby.id, { vaccineRecords: updated });
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Baby Profile",
      `Are you sure you want to delete ${baby.name}'s profile? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteBaby(baby.id);
            router.back();
          },
        },
      ]
    );
  };

  const tabs: { key: DetailTab; icon: React.ComponentProps<typeof Ionicons>["name"]; label: string }[] = [
    { key: "overview", icon: "person-outline", label: "Overview" },
    { key: "vaccines", icon: "shield-checkmark-outline", label: "Vaccines" },
    { key: "feeding", icon: "nutrition-outline", label: "Feeding" },
    { key: "sleep", icon: "moon-outline", label: "Sleep" },
    { key: "milestones", icon: "flag-outline", label: "Milestones" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.heroHeader, { backgroundColor: themeBg, paddingTop: topInset + 16 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={themeColor} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={22} color={colors.destructive} />
          </TouchableOpacity>
        </View>
        <View style={styles.heroContent}>
          <View style={[styles.heroAvatar, { backgroundColor: "white" }]}>
            <Ionicons name="happy" size={56} color={themeColor} />
          </View>
          <Text style={[styles.heroName, { color: themeColor }]}>{baby.name}</Text>
          <Text style={[styles.heroAge, { color: `${themeColor}BB` }]}>
            {ageStr} old · Born {new Date(baby.birthDate).toLocaleDateString()}
          </Text>
          {baby.weightRecords.length > 0 && (
            <Text style={[styles.heroWeight, { color: `${themeColor}99` }]}>
              {baby.weightRecords[baby.weightRecords.length - 1]?.weight}kg
            </Text>
          )}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.tabScroll, { borderBottomColor: colors.border }]}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && { borderBottomColor: themeColor, borderBottomWidth: 2 },
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon}
              size={16}
              color={activeTab === tab.key ? themeColor : colors.mutedForeground}
            />
            <Text style={[styles.tabLabel, { color: activeTab === tab.key ? themeColor : colors.mutedForeground }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomInset + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "overview" && (
          <View style={{ gap: 16 }}>
            {/* Record buttons row */}
            <View style={styles.recordBtnRow}>
              <TouchableOpacity
                style={[styles.recordBtn, { borderColor: themeColor, backgroundColor: `${themeColor}10` }]}
                onPress={() => { setShowAddHeight(false); setShowAddWeight((v) => !v); }}
              >
                <Ionicons name="scale-outline" size={20} color={themeColor} />
                <Text style={[styles.recordBtnText, { color: themeColor }]}>Weight</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.recordBtn, { borderColor: "#7B6CF6", backgroundColor: "#7B6CF610" }]}
                onPress={() => { setShowAddWeight(false); setShowAddHeight((v) => !v); }}
              >
                <Ionicons name="resize-outline" size={20} color="#7B6CF6" />
                <Text style={[styles.recordBtnText, { color: "#7B6CF6" }]}>Height</Text>
              </TouchableOpacity>
            </View>

            {showAddWeight && (
              <View style={[styles.inlineForm, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.label, { color: colors.foreground }]}>Weight (kg)</Text>
                <TextInput
                  style={[styles.inlineInput, { color: colors.foreground, borderColor: colors.border }]}
                  placeholder="e.g. 5.2"
                  placeholderTextColor={colors.mutedForeground}
                  value={newWeight}
                  onChangeText={setNewWeight}
                  keyboardType="decimal-pad"
                  autoFocus
                />
                <View style={styles.inlineRow}>
                  <TouchableOpacity style={[styles.inlineBtn, { borderColor: colors.border }]} onPress={() => setShowAddWeight(false)}>
                    <Text style={[styles.inlineBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.inlineBtn, { backgroundColor: themeColor, borderColor: themeColor }]} onPress={handleAddWeight}>
                    <Text style={[styles.inlineBtnText, { color: "#fff" }]}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {showAddHeight && (
              <View style={[styles.inlineForm, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.label, { color: colors.foreground }]}>Height (cm)</Text>
                <TextInput
                  style={[styles.inlineInput, { color: colors.foreground, borderColor: colors.border }]}
                  placeholder="e.g. 62"
                  placeholderTextColor={colors.mutedForeground}
                  value={newHeight}
                  onChangeText={setNewHeight}
                  keyboardType="decimal-pad"
                  autoFocus
                />
                <View style={styles.inlineRow}>
                  <TouchableOpacity style={[styles.inlineBtn, { borderColor: colors.border }]} onPress={() => setShowAddHeight(false)}>
                    <Text style={[styles.inlineBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.inlineBtn, { backgroundColor: "#7B6CF6", borderColor: "#7B6CF6" }]} onPress={handleAddHeight}>
                    <Text style={[styles.inlineBtnText, { color: "#fff" }]}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Weight growth chart */}
            <GrowthChart
              type="weight"
              gender={baby.gender}
              birthDate={baby.birthDate}
              records={baby.weightRecords.map((r) => ({ date: r.date, value: r.weight }))}
              unit="kg"
              color={themeColor}
            />

            {/* Height growth chart */}
            <GrowthChart
              type="height"
              gender={baby.gender}
              birthDate={baby.birthDate}
              records={baby.heightRecords.map((r) => ({ date: r.date, value: r.height }))}
              unit="cm"
              color="#7B6CF6"
            />

            <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Quick Stats</Text>
              <View style={styles.statsGrid}>
                <StatBox label="Feedings" value={`${baby.feedingRecords.length}`} icon="nutrition-outline" color="#E8637A" colors={colors} />
                <StatBox label="Sleep Records" value={`${baby.sleepRecords.length}`} icon="moon-outline" color="#7B6CF6" colors={colors} />
                <StatBox label="Milestones" value={`${baby.milestones.length}`} icon="flag-outline" color="#5BB8A6" colors={colors} />
                <StatBox
                  label="Vaccines Done"
                  value={`${baby.vaccineRecords.filter((v) => v.status === "completed").length}`}
                  icon="shield-checkmark-outline"
                  color="#F5A623"
                  colors={colors}
                />
              </View>
            </View>
          </View>
        )}

        {activeTab === "vaccines" && (
          <View style={{ gap: 12 }}>
            {(["upcoming", "completed", "missed"] as VaccineRecord["status"][]).map((status) => {
              const list = baby.vaccineRecords.filter((v) => v.status === status);
              if (list.length === 0) return null;
              const statusColor = status === "completed" ? "#5BB8A6" : status === "upcoming" ? "#F5A623" : "#E84545";
              const statusLabel = status === "upcoming" ? "Upcoming" : status === "completed" ? "Completed" : "Overdue";
              return (
                <View key={status}>
                  <View style={styles.sectionHdr}>
                    <View style={[styles.sectionBar, { backgroundColor: statusColor }]} />
                    <Text style={[styles.sectionHdrText, { color: colors.foreground }]}>{statusLabel} ({list.length})</Text>
                  </View>
                  {list.map((v) => (
                    <View key={v.id} style={[styles.vaccineRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                      <View style={[styles.vaccineIcon, { backgroundColor: `${statusColor}18` }]}>
                        <Ionicons name="shield-checkmark-outline" size={20} color={statusColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.vaccineName, { color: colors.foreground }]}>{v.name} (Dose {v.doseNumber})</Text>
                        <Text style={[styles.vaccineDate, { color: colors.mutedForeground }]}>
                          {status === "completed" && v.givenDate ? `Given: ${new Date(v.givenDate).toLocaleDateString()}` : `Due: ${new Date(v.scheduledDate).toLocaleDateString()}`}
                        </Text>
                      </View>
                      {status === "upcoming" && (
                        <TouchableOpacity
                          style={[styles.markBtn, { backgroundColor: "#5BB8A6" }]}
                          onPress={() => markVaccineComplete(v.id)}
                        >
                          <Ionicons name="checkmark" size={18} color="#fff" />
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
        )}

        {activeTab === "feeding" && (
          <View style={{ gap: 12 }}>
            <TouchableOpacity
              style={[styles.addCard, { borderColor: "#E8637A", backgroundColor: "#FFF0F5" }]}
              onPress={() => setShowAddFeeding(true)}
            >
              <Ionicons name="add-circle" size={22} color="#E8637A" />
              <Text style={[styles.addCardText, { color: "#E8637A" }]}>Log Feeding</Text>
            </TouchableOpacity>

            {showAddFeeding && (
              <View style={[styles.inlineForm, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.label, { color: colors.foreground }]}>Feeding Type</Text>
                <View style={styles.feedTypeRow}>
                  {(["breast", "formula", "solid", "water"] as const).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.feedTypeBtn, { backgroundColor: newFeedType === type ? "#E8637A" : colors.secondary, borderColor: newFeedType === type ? "#E8637A" : colors.border }]}
                      onPress={() => setNewFeedType(type)}
                    >
                      <Text style={{ color: newFeedType === type ? "#fff" : colors.foreground, fontSize: 13, fontFamily: "Inter_500Medium", textTransform: "capitalize" }}>{type}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={styles.inlineRow}>
                  <TouchableOpacity style={[styles.inlineBtn, { borderColor: colors.border }]} onPress={() => setShowAddFeeding(false)}>
                    <Text style={[styles.inlineBtnText, { color: colors.mutedForeground }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.inlineBtn, { backgroundColor: "#E8637A", borderColor: "#E8637A" }]} onPress={handleAddFeeding}>
                    <Text style={[styles.inlineBtnText, { color: "#fff" }]}>Log</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {baby.feedingRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="nutrition-outline" size={40} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No feedings logged yet</Text>
              </View>
            ) : (
              baby.feedingRecords.slice(0, 20).map((f) => (
                <View key={f.id} style={[styles.feedRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.feedIcon, { backgroundColor: "#FFF0F5" }]}>
                    <Ionicons name="nutrition-outline" size={20} color="#E8637A" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.feedType, { color: colors.foreground }]}>{f.type}</Text>
                    <Text style={[styles.feedTime, { color: colors.mutedForeground }]}>{new Date(f.date).toLocaleString()}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === "sleep" && (
          <View style={{ gap: 12 }}>
            <TouchableOpacity
              style={[styles.addCard, { borderColor: "#7B6CF6", backgroundColor: "#F3F0FF" }]}
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                const record: SleepRecord = {
                  id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                  startTime: new Date().toISOString(),
                };
                await updateBaby(baby.id, { sleepRecords: [record, ...baby.sleepRecords] });
              }}
            >
              <Ionicons name="moon" size={22} color="#7B6CF6" />
              <Text style={[styles.addCardText, { color: "#7B6CF6" }]}>Log Sleep</Text>
            </TouchableOpacity>

            {baby.sleepRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="moon-outline" size={40} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No sleep records yet</Text>
              </View>
            ) : (
              baby.sleepRecords.slice(0, 15).map((s) => (
                <View key={s.id} style={[styles.feedRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.feedIcon, { backgroundColor: "#F3F0FF" }]}>
                    <Ionicons name="moon-outline" size={20} color="#7B6CF6" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.feedType, { color: colors.foreground }]}>
                      {s.durationMinutes ? `${Math.floor(s.durationMinutes / 60)}h ${s.durationMinutes % 60}m` : "Sleep session"}
                    </Text>
                    <Text style={[styles.feedTime, { color: colors.mutedForeground }]}>{new Date(s.startTime).toLocaleString()}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === "milestones" && (
          <View style={{ gap: 12 }}>
            {[
              { title: "First Smile", category: "social" as const },
              { title: "Holds Head Up", category: "motor" as const },
              { title: "Rolling Over", category: "motor" as const },
              { title: "Sitting Up", category: "motor" as const },
              { title: "First Tooth", category: "other" as const },
              { title: "Crawling", category: "motor" as const },
              { title: "First Steps", category: "motor" as const },
              { title: "First Words", category: "language" as const },
            ].map((milestone) => {
              const achieved = baby.milestones.find((m) => m.title === milestone.title);
              return (
                <View key={milestone.title} style={[styles.milestoneRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.milestoneDot, { backgroundColor: achieved ? "#5BB8A6" : colors.muted }]}>
                    <Ionicons name={achieved ? "checkmark" : "time-outline"} size={16} color={achieved ? "#fff" : colors.mutedForeground} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.milestoneName, { color: colors.foreground }]}>{milestone.title}</Text>
                    {achieved && (
                      <Text style={[styles.milestoneDate, { color: colors.mutedForeground }]}>
                        {new Date(achieved.date).toLocaleDateString()}
                      </Text>
                    )}
                  </View>
                  {!achieved && (
                    <TouchableOpacity
                      style={[styles.achieveBtn, { backgroundColor: "#5BB8A6" }]}
                      onPress={async () => {
                        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        const newMilestone = {
                          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                          title: milestone.title,
                          date: new Date().toISOString().split("T")[0] ?? "",
                          category: milestone.category,
                        };
                        await updateBaby(baby.id, { milestones: [...baby.milestones, newMilestone] });
                      }}
                    >
                      <Text style={styles.achieveBtnText}>Achieved!</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function StatBox({ label, value, icon, color, colors }: {
  label: string; value: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.statBox, { backgroundColor: `${color}10` }]}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.statVal, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  backLink: { fontSize: 15, fontFamily: "Inter_500Medium" },
  heroHeader: { paddingHorizontal: 20, paddingBottom: 24 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  deleteBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  heroContent: { alignItems: "center", gap: 6 },
  heroAvatar: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center", marginBottom: 8, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 10, elevation: 3 },
  heroName: { fontSize: 28, fontFamily: "Inter_700Bold" },
  heroAge: { fontSize: 14, fontFamily: "Inter_400Regular" },
  heroWeight: { fontSize: 13, fontFamily: "Inter_400Regular" },
  tabScroll: { borderBottomWidth: 1 },
  tab: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 14 },
  tabLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
  addCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 14, borderWidth: 1.5, borderStyle: "dashed" },
  addCardText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  inlineForm: { padding: 16, borderRadius: 14, borderWidth: 1, gap: 12 },
  inlineInput: { height: 48, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  inlineRow: { flexDirection: "row", gap: 10 },
  inlineBtn: { flex: 1, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: 1 },
  inlineBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  infoCard: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 8 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  histRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderTopWidth: 1 },
  histDate: { fontSize: 13, fontFamily: "Inter_400Regular" },
  histVal: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statBox: { width: "47%", alignItems: "center", padding: 14, borderRadius: 14, gap: 4 },
  statVal: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sectionHdr: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8, marginTop: 4 },
  sectionBar: { width: 4, height: 18, borderRadius: 2 },
  sectionHdrText: { fontSize: 15, fontFamily: "Inter_700Bold" },
  vaccineRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  vaccineIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  vaccineName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  vaccineDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  markBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  feedRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  feedIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  feedType: { fontSize: 14, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" },
  feedTime: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  feedTypeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  feedTypeBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  emptyState: { alignItems: "center", gap: 12, paddingVertical: 40 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  recordBtnRow: { flexDirection: "row", gap: 10 },
  recordBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderRadius: 14, borderWidth: 1.5, borderStyle: "dashed" },
  recordBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  milestoneRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderRadius: 14, borderWidth: 1 },
  milestoneDot: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  milestoneName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  milestoneDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  achieveBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  achieveBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
