import React, { useEffect, useState } from "react";
import {
  Alert,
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
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import {
  requestNotificationPermission,
  scheduleVaccineNotifications,
  getScheduledVaccineNotificationsCount,
} from "@/utils/notifications";

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { user, babies, pregnancies, emergencyContacts, deleteBaby, logout } = useApp();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const [notifCount, setNotifCount] = useState(0);
  const [notifPermission, setNotifPermission] = useState<string>("unknown");
  const [storageSize, setStorageSize] = useState<string>("...");

  useEffect(() => {
    loadStats();
  }, [babies]);

  const loadStats = async () => {
    const count = await getScheduledVaccineNotificationsCount();
    setNotifCount(count);

    if (Platform.OS !== "web") {
      const { status } = await Notifications.getPermissionsAsync();
      setNotifPermission(status);
    } else {
      setNotifPermission("not supported on web");
    }

    try {
      const keys = await AsyncStorage.getAllKeys();
      let total = 0;
      const pairs = await AsyncStorage.multiGet(keys);
      for (const [, val] of pairs) {
        total += (val ?? "").length;
      }
      setStorageSize(total < 1024 ? `${total} B` : `${(total / 1024).toFixed(1)} KB`);
    } catch {
      setStorageSize("N/A");
    }
  };

  const handleTestNotification = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Web", "Push notifications are not supported on web. Test on a native device.");
      return;
    }
    const granted = await requestNotificationPermission();
    if (!granted) {
      Alert.alert("Permission Denied", "Please enable notifications in device settings.");
      return;
    }
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "MotherKeya Test",
        body: "Push notifications are working correctly!",
        data: { test: true },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2, repeats: false },
    });
    Alert.alert("Sent!", "You should receive a test notification in 2 seconds.");
  };

  const handleRescheduleNotifications = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Web", "Notifications are not supported on web.");
      return;
    }
    await scheduleVaccineNotifications(babies);
    const count = await getScheduledVaccineNotificationsCount();
    setNotifCount(count);
    Alert.alert("Done", `Rescheduled ${count} vaccine notification(s).`);
  };

  const handleClearNotifications = async () => {
    if (Platform.OS === "web") return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    setNotifCount(0);
    Alert.alert("Cleared", "All scheduled notifications have been removed.");
  };

  const handleDeleteBaby = (id: string, name: string) => {
    Alert.alert("Delete Baby", `Remove ${name}'s profile? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteBaby(id);
        },
      },
    ]);
  };

  const handleClearAllData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete ALL app data including babies, pregnancies, and your account. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Everything",
          style: "destructive",
          onPress: async () => {
            if (Platform.OS !== "web") {
              await Notifications.cancelAllScheduledNotificationsAsync();
            }
            await logout();
            router.replace("/(auth)/welcome");
          },
        },
      ]
    );
  };

  const handleExportData = async () => {
    const data = {
      exportedAt: new Date().toISOString(),
      user,
      babies,
      pregnancies,
      emergencyContacts,
    };
    const json = JSON.stringify(data, null, 2);
    Alert.alert(
      "Data Export",
      `Your data has been prepared (${(json.length / 1024).toFixed(1)} KB). On a real device this would be shared via the system share sheet.\n\nBabies: ${babies.length}\nPregnancies: ${pregnancies.length}\nEmergency Contacts: ${emergencyContacts.length}`,
      [{ text: "OK" }]
    );
  };

  const totalVaccines = babies.reduce((sum, b) => sum + b.vaccineRecords.length, 0);
  const completedVaccines = babies.reduce(
    (sum, b) => sum + b.vaccineRecords.filter((v) => v.status === "completed").length,
    0
  );
  const overdueVaccines = babies.reduce(
    (sum, b) => sum + b.vaccineRecords.filter((v) => v.status === "missed").length,
    0
  );
  const totalFeedings = babies.reduce((sum, b) => sum + b.feedingRecords.length, 0);
  const totalMilestones = babies.reduce((sum, b) => sum + b.milestones.length, 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 16, backgroundColor: "#1a1a2e" }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.adminBadge}>
            <Ionicons name="shield" size={14} color="#fff" />
            <Text style={styles.adminBadgeText}>ADMIN</Text>
          </View>
          <Text style={styles.headerTitle}>Admin Panel</Text>
          <Text style={styles.headerSub}>MotherKeya v1.0.0</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        {/* Current User */}
        <SectionHeader title="Current User" icon="person-circle" color="#7B6CF6" colors={colors} />
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Row label="Name" value={user?.name ?? "—"} colors={colors} />
          <Row label="Mode" value={user?.mode ?? "—"} colors={colors} />
          <Row label="Email" value={user?.email ?? "No email"} colors={colors} />
          <Row label="ID" value={user?.id ?? "—"} mono colors={colors} />
        </View>

        {/* Overview Stats */}
        <SectionHeader title="Data Overview" icon="analytics" color="#5BB8A6" colors={colors} />
        <View style={styles.statsGrid}>
          <StatTile icon="happy" label="Babies" value={`${babies.length}`} color="#E8637A" colors={colors} />
          <StatTile icon="heart" label="Pregnancies" value={`${pregnancies.length}`} color="#E8637A" colors={colors} />
          <StatTile icon="shield-checkmark" label="Vaccines Done" value={`${completedVaccines}`} color="#5BB8A6" colors={colors} />
          <StatTile icon="alert-circle" label="Overdue" value={`${overdueVaccines}`} color="#E84545" colors={colors} />
          <StatTile icon="nutrition" label="Feedings" value={`${totalFeedings}`} color="#F5A623" colors={colors} />
          <StatTile icon="flag" label="Milestones" value={`${totalMilestones}`} color="#7B6CF6" colors={colors} />
          <StatTile icon="call" label="Contacts" value={`${emergencyContacts.length}`} color="#5BB8A6" colors={colors} />
          <StatTile icon="server" label="Storage" value={storageSize} color={colors.mutedForeground} colors={colors} />
        </View>

        {/* Notifications */}
        <SectionHeader title="Push Notifications" icon="notifications" color="#F5A623" colors={colors} />
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Row label="Permission" value={notifPermission} colors={colors} />
          <Row label="Scheduled" value={`${notifCount} notification(s)`} colors={colors} />
          <View style={styles.btnRow}>
            <ActionBtn
              label="Send Test"
              icon="send"
              color="#7B6CF6"
              onPress={handleTestNotification}
              colors={colors}
            />
            <ActionBtn
              label="Reschedule"
              icon="refresh"
              color="#5BB8A6"
              onPress={handleRescheduleNotifications}
              colors={colors}
            />
            <ActionBtn
              label="Clear All"
              icon="close-circle"
              color="#F5A623"
              onPress={handleClearNotifications}
              colors={colors}
            />
          </View>
        </View>

        {/* Baby Management */}
        <SectionHeader title={`Baby Profiles (${babies.length})`} icon="happy-outline" color="#E8637A" colors={colors} />
        {babies.length === 0 ? (
          <EmptyCard message="No baby profiles yet" colors={colors} />
        ) : (
          babies.map((baby) => {
            const ageMs = Date.now() - new Date(baby.birthDate).getTime();
            const ageMonths = Math.floor(ageMs / (1000 * 60 * 60 * 24 * 30.4));
            const themeColor = baby.gender === "male" ? "#4A90D9" : "#E8637A";
            return (
              <View key={baby.id} style={[styles.babyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.babyAvatar, { backgroundColor: `${themeColor}20` }]}>
                  <Ionicons name="happy" size={28} color={themeColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.babyName, { color: colors.foreground }]}>{baby.name}</Text>
                  <Text style={[styles.babySub, { color: colors.mutedForeground }]}>
                    {ageMonths}mo · {baby.gender} · {baby.vaccineRecords.filter((v) => v.status === "completed").length}/{baby.vaccineRecords.length} vaccines
                  </Text>
                  <Text style={[styles.babyId, { color: colors.mutedForeground }]}>{baby.id}</Text>
                </View>
                <View style={styles.babyActions}>
                  <TouchableOpacity
                    style={[styles.babyActionBtn, { backgroundColor: "#E8637A20" }]}
                    onPress={() => router.push(`/baby/${baby.id}`)}
                  >
                    <Ionicons name="eye-outline" size={16} color="#E8637A" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.babyActionBtn, { backgroundColor: "#E8454520" }]}
                    onPress={() => handleDeleteBaby(baby.id, baby.name)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#E84545" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}

        {/* Pregnancy Records */}
        <SectionHeader title={`Pregnancies (${pregnancies.length})`} icon="heart-outline" color="#E8637A" colors={colors} />
        {pregnancies.length === 0 ? (
          <EmptyCard message="No pregnancy records" colors={colors} />
        ) : (
          pregnancies.map((preg) => (
            <View key={preg.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Row label="LMP Date" value={preg.lmpDate} colors={colors} />
              <Row label="Due Date" value={preg.dueDate} colors={colors} />
              <Row label="Active" value={preg.isActive ? "Yes" : "No"} colors={colors} />
              <Row label="ID" value={preg.id} mono colors={colors} />
            </View>
          ))
        )}

        {/* Emergency Contacts */}
        <SectionHeader title={`Emergency Contacts (${emergencyContacts.length})`} icon="call-outline" color="#E84545" colors={colors} />
        {emergencyContacts.length === 0 ? (
          <EmptyCard message="No emergency contacts" colors={colors} />
        ) : (
          emergencyContacts.map((c) => (
            <View key={c.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Row label="Name" value={c.name} colors={colors} />
              <Row label="Phone" value={c.phone} colors={colors} />
              <Row label="Relationship" value={c.relationship} colors={colors} />
            </View>
          ))
        )}

        {/* Data Management */}
        <SectionHeader title="Data Management" icon="server-outline" color="#E84545" colors={colors} />
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={[styles.dangerRow, { borderColor: colors.border }]} onPress={handleExportData}>
            <Ionicons name="download-outline" size={22} color="#5BB8A6" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.dangerLabel, { color: colors.foreground }]}>Export All Data</Text>
              <Text style={[styles.dangerSub, { color: colors.mutedForeground }]}>Download as JSON backup</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.dangerRow, { borderColor: colors.border, borderTopWidth: 1 }]}
            onPress={handleClearAllData}
          >
            <Ionicons name="trash" size={22} color="#E84545" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.dangerLabel, { color: "#E84545" }]}>Clear All Data</Text>
              <Text style={[styles.dangerSub, { color: colors.mutedForeground }]}>Permanently delete everything</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#E84545" />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

function SectionHeader({ title, icon, color, colors }: {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={[styles.sectionIcon, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{title.toUpperCase()}</Text>
    </View>
  );
}

function Row({ label, value, mono, colors }: {
  label: string;
  value: string;
  mono?: boolean;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.row, { borderTopColor: colors.border }]}>
      <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text
        style={[
          styles.rowValue,
          { color: colors.foreground },
          mono && { fontFamily: "Inter_400Regular", fontSize: 11 },
        ]}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

function StatTile({ icon, label, value, color, colors }: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.statTile, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function ActionBtn({ label, icon, color, onPress, colors }: {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <TouchableOpacity
      style={[styles.actionBtn, { backgroundColor: `${color}18`, borderColor: `${color}40` }]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[styles.actionBtnText, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function EmptyCard({ message, colors }: { message: string; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  headerCenter: { alignItems: "center", gap: 4 },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#E8637A",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  adminBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 1 },
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.6)" },
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8, marginBottom: 4 },
  sectionIcon: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1.2 },
  card: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1 },
  rowLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  rowValue: { fontSize: 13, fontFamily: "Inter_600SemiBold", maxWidth: "60%", textAlign: "right" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statTile: { width: "22%", flexGrow: 1, alignItems: "center", padding: 12, borderRadius: 14, borderWidth: 1, gap: 4 },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "center" },
  btnRow: { flexDirection: "row", gap: 8, padding: 12 },
  actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  actionBtnText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  babyCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, borderWidth: 1 },
  babyAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  babyName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  babySub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  babyId: { fontSize: 9, fontFamily: "Inter_400Regular", marginTop: 2 },
  babyActions: { flexDirection: "row", gap: 6 },
  babyActionBtn: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  dangerRow: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  dangerLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  dangerSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  emptyCard: { borderRadius: 16, borderWidth: 1, padding: 20, alignItems: "center" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
