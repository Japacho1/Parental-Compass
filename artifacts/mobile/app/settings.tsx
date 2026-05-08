import React from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const router = useRouter();
  const { user, logout } = useApp();
  const colorScheme = useColorScheme();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const handleLogout = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out? Your local data will be cleared.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            await logout();
            router.replace("/(auth)/welcome");
          },
        },
      ]
    );
  };

  const sections = [
    {
      title: "Account",
      items: [
        {
          icon: "person-circle-outline" as const,
          label: user?.mode === "guest" ? "Guest Mode" : user?.email ?? user?.name ?? "Account",
          sublabel: user?.mode === "guest" ? "Sign in for cloud backup" : "Signed in",
          color: colors.primary,
          onPress: user?.mode === "guest" ? () => router.push("/(auth)/login") : undefined,
        },
      ],
    },
    {
      title: "Health & Safety",
      items: [
        {
          icon: "alert-circle-outline" as const,
          label: "Emergency Contacts",
          sublabel: "Quick-dial for emergencies",
          color: "#E84545",
          onPress: () => router.push("/emergency"),
        },
        {
          icon: "shield-checkmark-outline" as const,
          label: "Vaccine Schedules",
          sublabel: "Manage immunization records",
          color: "#5BB8A6",
          onPress: () => router.push("/(tabs)/health"),
        },
      ],
    },
    {
      title: "App",
      items: [
        {
          icon: "sparkles-outline" as const,
          label: "AI Chat Assistant",
          sublabel: "Powered by Gemini AI",
          color: "#7B6CF6",
          onPress: () => router.push("/(tabs)/chat"),
        },
        {
          icon: "shield-outline" as const,
          label: "Admin Panel",
          sublabel: "Manage app data & notifications",
          color: "#1a1a2e",
          onPress: () => router.push("/admin"),
        },
        {
          icon: "information-circle-outline" as const,
          label: "About MotherKeya",
          sublabel: "Version 1.0.0",
          color: colors.mutedForeground,
          onPress: () =>
            Alert.alert(
              "MotherKeya",
              "Version 1.0.0\n\nMotherKeya is your comprehensive pregnancy and baby care companion. Track growth, vaccinations, feedings, and get AI-powered guidance.\n\nFor medical emergencies, always contact your healthcare provider."
            ),
        },
      ],
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={[styles.profileCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
          <Ionicons name={user?.mode === "guest" ? "person-outline" : "person"} size={40} color={colors.primaryForeground} />
        </View>
        <View>
          <Text style={[styles.profileName, { color: colors.foreground }]}>
            {user?.mode === "guest" ? "Guest User" : user?.name ?? "User"}
          </Text>
          <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>
            {user?.mode === "guest" ? "Not signed in" : user?.email ?? ""}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{section.title}</Text>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {section.items.map((item, i) => (
                <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.settingRow,
                    i > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                  ]}
                  onPress={item.onPress}
                  disabled={!item.onPress}
                  activeOpacity={item.onPress ? 0.7 : 1}
                >
                  <View style={[styles.settingIcon, { backgroundColor: `${item.color}18` }]}>
                    <Ionicons name={item.icon} size={22} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.settingLabel, { color: colors.foreground }]}>{item.label}</Text>
                    {item.sublabel && (
                      <Text style={[styles.settingSub, { color: colors.mutedForeground }]}>{item.sublabel}</Text>
                    )}
                  </View>
                  {item.onPress && (
                    <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <View style={[styles.disclaimerCard, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Ionicons name="information-circle-outline" size={18} color={colors.accent} />
          <Text style={[styles.disclaimerText, { color: colors.mutedForeground }]}>
            MotherKeya provides health information for educational purposes only. Always consult a qualified healthcare provider for medical advice.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.logoutBtn, { borderColor: colors.destructive }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={22} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 16 },
  backBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 16, marginHorizontal: 20, padding: 20, borderRadius: 20, borderWidth: 1, marginBottom: 24 },
  profileAvatar: { width: 70, height: 70, borderRadius: 35, alignItems: "center", justifyContent: "center" },
  profileName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  profileEmail: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 4 },
  content: { paddingHorizontal: 20, gap: 20 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 1 },
  sectionCard: { borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  settingIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  settingLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  settingSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  disclaimerCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 14, borderRadius: 14, borderWidth: 1 },
  disclaimerText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, height: 56, borderRadius: 16, borderWidth: 1.5 },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
